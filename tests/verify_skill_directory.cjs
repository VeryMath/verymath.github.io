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
const rows = visible();
assert.ok(rows.length >= 52);
const snapshot = JSON.parse(fs.readFileSync(path.join(site, "skills/catalog.json"), "utf8"));
assert.equal(snapshot.schema_version, 1);
assert.deepEqual(snapshot.groups.flatMap(group => group.catalog.skills.map(skill => skill.id)), rows.map(row => row.id));
for (const { catalog, source } of snapshot.groups) {
  assert.equal(catalog.id, source.id);
  for (const skill of catalog.skills) {
    const row = document.getElementById(skill.id);
    assert.equal(row.dataset.version, source.packages[skill.id].version);
    const verified = Object.values(snapshot.maintenance_checks.records).some(list => list.includes(skill.id));
    const record = row.querySelector(".vm-dir-verification");
    assert.equal(record.dataset.checked, String(verified));
    if (verified) assert.ok(record.textContent.includes(snapshot.maintenance_checks.checked_on));
    assert.equal(row.dataset.path, source.packages[skill.id].path);
    assert.equal(row.closest("tbody").dataset.repo, catalog.repo);
    assert.equal(row.querySelector(".vm-dir-question .lang-zh").textContent, skill.prompt_zh);
    assert.equal(row.querySelector(".vm-dir-question .lang-en").textContent, skill.prompt_en);
  }
}
for (const language of ["en", "zh"]) {
  const file = language === "zh" ? "HANDBOOK.zh-CN.html" : "HANDBOOK.html";
  const book = new JSDOM(fs.readFileSync(path.join(site, "handbook", file), "utf8"));
  const contents = book.window.document;
  assert.equal(contents.documentElement.lang, language === "zh" ? "zh-CN" : "en");
  const entries = [...contents.querySelectorAll(".vm-handbook-group li a")];
  assert.deepEqual(entries.map(node => node.querySelector("code").textContent), rows.map(row => row.id));
  assert.equal(contents.querySelectorAll(".vm-handbook-tasks a").length, one("#vm-dir-task").options.length - 1);
  for (const [i, link] of entries.entries()) {
    const row = rows[i];
    assert.equal(link.getAttribute("href"), "/skills/?q=" + row.id + "#example-" + row.id);
    assert.ok(link.textContent.includes(row.querySelector(".vm-dir-name .lang-" + language).textContent));
    assert.ok(link.parentElement.textContent.includes(row.dataset.version));
  }
  const bookText = contents.body.textContent;
  for (const command of ["plan", "stage", "test", "apply", "restore", "status"]) {
    assert.ok(bookText.includes("scripts/verymath.py " + command), command);
  }
  assert.ok(bookText.includes("verymath.lock.json"));
  assert.equal(bookText.includes("{%"), false);
  book.window.close();
}
assert.equal(window.location.search, "");
search("admm");
assert.ok(visible().some(row => row.id === "convergence-analysis"));
assert.ok(visible().some(row => row.id === "scientific-computing-reproduction"));
search("PDE");
assert.deepEqual(visible().map(row => row.id), ["pde-solver"]);
for (const row of rows) {
  const labels = [...row.querySelectorAll(".vm-dir-name > span, .vm-dir-purpose > span")].map(node => node.textContent);
  for (const text of [row.id, ...labels, ...row.dataset.aliases.split("|")]) {
    search(text);
    assert.equal(visible()[0]?.id, row.id, text);
  }
}
for (const [text, id] of [
  ["读懂一篇图论论文", "graph-theory-paper-reading"],
  ["把猜想改成能检查的题目", "discover-math-problems"],
  ["请给反例", "counterexample-search"],
  ["用 Lean 证明非零实数的平方为正", "lean-formalization"],
  ["Can repeated measures be analyzed as independent observations?", "statistical-inference"],
  ["构造能区分无割点和 Hamilton 性的例子", "example-lab"],
  ["夹住 √2 并证明根唯一", "certified-computation"],
  ["Review a manuscript", "math-paper-review"],
  ["matrix conditioning", "numerical-linear-algebra"],
  ["检查迭代轨道的反例", "counterexample-search"],
]) {
  search(text);
  assert.equal(visible()[0]?.id, id, text);
  assert.ok(visible().length <= 3);
  assert.ok(visible().every(row => row.querySelector(".vm-dir-why:not([hidden])").textContent.trim()));
}
search("我想把猜想改成能检查的题目并用 Lean 验证");
assert.ok(visible().some(row => row.id === "discover-math-problems"));
assert.ok(visible().some(row => row.id === "lean-formalization"));
search("编排交响音乐");
assert.equal(visible().length, 0);
assert.equal(one(".vm-dir-empty").hidden, false);
search("");
const select = (selector, value) => {
  const node = one(selector);
  node.value = value;
  node.dispatchEvent(new window.Event("change"));
};
for (const [selector, field] of [["#vm-dir-task", "tasks"], ["#vm-dir-direction", "directions"]]) {
  for (const option of [...one(selector).options].slice(1)) {
    select(selector, option.value);
    const expected = rows.filter(row => row.dataset[field].split(" ").includes(option.value));
    assert.ok(expected.length);
    assert.equal(visible().length, Math.min(3, expected.length));
    if (field === "tasks") assert.deepEqual(visible().map(row => row.id), option.dataset.featured.split(" "));
    if (expected.length > 3) {
      one("[data-expand]").click();
      assert.deepEqual(visible().map(row => row.id).sort(), expected.map(row => row.id).sort());
      one("[data-expand]").click();
    }
  }
  select(selector, "");
}
select("#vm-dir-task", "model");
select("#vm-dir-direction", "dynamics");
assert.deepEqual(visible().map(row => row.id), ["model-formulation"]);
one("[data-reset]").click();
assert.equal(visible().length, rows.length);
assert.equal(window.location.search, "");
const manualCopy = (row, kind) => {
  const button = row.querySelector('[data-copy="' + kind + '"]');
  assert.equal(button.hidden, false);
  button.click();
  const panel = row.nextElementSibling;
  const prompt = panel.querySelector("textarea").value;
  assert.ok(prompt.includes(row.id));
  assert.ok(!prompt.includes("undefined"));
  panel.querySelector("button").click();
  assert.equal(one(".vm-dir-manual"), null);
  return prompt;
};
for (const language of ["en", "zh"]) {
  document.documentElement.dataset.vmLang = language;
  document.dispatchEvent(new window.CustomEvent("vm:langchange"));
  assert.equal(document.title, language === "zh" ? "技能总览 | VeryMath" : "Skill Directory | VeryMath");
  for (const row of rows) {
    const prompt = manualCopy(row, "install");
    assert.ok(prompt.includes("https://github.com/VeryMath/" + row.closest("tbody").dataset.repo));
    assert.ok(prompt.includes(row.dataset.path + "/"));
    assert.ok(prompt.includes(row.dataset.version));
    assert.ok(prompt.includes("scripts/check_skill_version.py"));
    if (row.dataset.channel === "preview") assert.ok(prompt.includes(language === "zh" ? "明确同意" : "explicit approval"));
    for (const dep of row.querySelectorAll(".vm-dir-dependencies code")) assert.ok(prompt.includes(dep.textContent));
    const cards = row.querySelector(".vm-dir-cards");
    if (cards) assert.ok(prompt.includes(cards.href));
    const update = manualCopy(row, "update");
    assert.ok(update.includes("verymath.lock.json"));
    assert.ok(update.includes(language === "zh" ? "只读" : "read-only"));
    assert.ok(!prompt.includes("skills/sagemath-skill/"));
    row.querySelector(".vm-dir-example").open = true;
    const exercise = manualCopy(row, "example");
    assert.ok(exercise.includes(row.querySelector(".vm-dir-question .lang-" + language).textContent));
    assert.ok(exercise.includes(row.querySelector(".vm-dir-exclude .lang-" + language).textContent));
    assert.ok(exercise.includes(row.querySelector(".vm-dir-check .lang-" + language).textContent));
  }
  const before = manualCopy(rows[0], "example");
  assert.ok(rows[0].querySelector("dl + [data-copy='update']"));
  one('[data-mode="research"]').click();
  assert.ok(rows[0].querySelector("dl + .vm-dir-question"));
  assert.equal(new URL(window.location.href).searchParams.get("mode"), "research");
  const after = manualCopy(rows[0], "example");
  assert.notEqual(before, after);
  assert.deepEqual(before.split("\n").slice(2), after.split("\n").slice(2));
  one('[data-mode="learn"]').click();
}
const linked = new JSDOM(page, { url: "https://verymath.github.io/skills/?mode=research&q=result-comparison#example-result-comparison", runScripts: "outside-only" });
linked.window.eval(script);
const fromHandbook = linked.window.document;
assert.equal(fromHandbook.querySelectorAll(".vm-dir-row:not([hidden])").length, 1);
assert.ok(fromHandbook.querySelector("#example-result-comparison").open);
assert.equal(fromHandbook.querySelector(".vm-directory").dataset.mode, "research");
linked.window.close();
console.log(rows.length + " Skills, two handbooks, exact names and aliases, search, filters, modes and " + rows.length * 6 + " bilingual prompts checked");
window.close();
