(() => {
  "use strict";

  const directory = document.querySelector(".vm-directory");
  const query = directory.querySelector("#vm-dir-query");
  const filters = directory.querySelector(".vm-dir-filters");
  const select = directory.querySelector(".vm-dir-select");
  const areas = [...filters.querySelectorAll("[data-area]")];
  const toolbar = directory.querySelector(".vm-dir-toolbar");
  const found = toolbar.querySelector("output");
  const empty = directory.querySelector(".vm-dir-empty");
  const message = directory.querySelector(".vm-dir-message");
  const grid = directory.querySelector(".vm-dir-grid");
  const zh = () => document.documentElement.dataset.vmLang === "zh";
  const normalize = text => text.normalize("NFKC").toLowerCase().replace(/[-_]+/g, " ");
  const groups = [...directory.querySelectorAll("tbody")].map(body => ({
    body,
    rows: [...body.querySelectorAll(".vm-dir-row")].map(row => {
      const name = row.querySelector(".vm-dir-name").textContent;
      const use = row.querySelector(".vm-dir-use").textContent;
      const terms = [body.dataset.terms, body.dataset.repo, row.dataset.keywords, name, use];
      return { row, search: normalize(terms.join(" ")) };
    }),
  }));
  const total = groups.reduce((sum, group) => sum + group.rows.length, 0);

  function filter() {
    const words = normalize(query.value).trim().split(/\s+/).filter(Boolean);
    let count = 0;
    for (const { body, rows } of groups) {
      const inArea = !select.value || select.value === body.dataset.group;
      let matches = 0;
      for (const { row, search } of rows) {
        row.hidden = !inArea || !words.every(word => search.includes(word));
        if (!row.hidden) matches++;
      }
      body.hidden = !matches;
      count += matches;
    }
    for (const button of areas) {
      button.setAttribute("aria-pressed", String(select.value === button.dataset.area));
    }
    found.textContent = count === total ? "" : (zh() ? `${count} / ${total} 项` : `${count} of ${total}`);
    empty.hidden = count !== 0;
  }

  function refresh() {
    directory.querySelector(".vm-dir-manual")?.remove();
    filter();
    if (location.protocol !== "file:") {
      const url = new URL(location.href);
      url.hash = "";
      for (const [key, value] of [["area", select.value], ["q", query.value.trim()]]) {
        if (value) url.searchParams.set(key, value);
        else url.searchParams.delete(key);
      }
      history.replaceState(null, "", url);
    }
    if (grid.getBoundingClientRect().top < 0) {
      grid.scrollIntoView({ block: "start" });
    }
  }

  function localize() {
    directory.querySelector(".vm-dir-manual")?.remove();
    document.title = zh() ? "技能总览 | VeryMath" : "Skill Directory | VeryMath";
    query.placeholder = zh() ? "搜索技能或用途" : "Search Skills";
    for (const option of select.options) option.textContent = zh() ? option.dataset.zh : option.dataset.en;
    for (const button of directory.querySelectorAll(".vm-dir-copy")) {
      button.setAttribute("aria-label", zh() ? button.dataset.labelZh : button.dataset.labelEn);
    }
    filter();
  }

  function installPrompt(row) {
    const repo = "https://github.com/VeryMath/" + row.closest("tbody").dataset.repo;
    const path = row.dataset.path;
    const review = row.hasAttribute("data-review");
    const task = zh() ? [
      `请帮我安装 VeryMath 的 ${row.id} 技能。`,
      `仓库 ${repo}，分支 main，目录 ${path}/。`,
      review ? "这个包仍在评审中，请先说明状态和使用限制，等我确认后再安装。" : "",
      "请保留完整 Git 仓库和相邻依赖，阅读 README 与目标 SKILL.md，只把指定入口链接到当前 Agent 的技能目录。",
      "先检查已有安装和本地修改。覆盖文件、更新版本或安装额外依赖前，请征求我的同意。",
      "分别报告是否能发现技能、能否使用 scripts/check_skill_version.py 核验版本、运行依赖是否就绪，并给一道可核查的小例题。",
    ] : [
      `Please install the VeryMath Skill ${row.id}.`,
      `Repository ${repo}, branch main, directory ${path}/.`,
      review ? "This package is in review. Explain its status and limitations and wait for my approval before installation." : "",
      "Keep the full Git checkout and sibling dependencies. Read the README and target SKILL.md, then link only the requested entrypoint into this agent's skills directory.",
      "Check existing installations and local edits. Ask before overwriting files, updating versions or installing extra dependencies.",
      "Report discovery, version verification with scripts/check_skill_version.py and runtime readiness separately. Include one small task with a way to verify the answer.",
    ];
    return task.filter(Boolean).join("\n");
  }

  function showPrompt(row, text) {
    const manual = directory.querySelector("#vm-dir-manual").content.firstElementChild.cloneNode(true);
    const field = manual.querySelector("textarea");
    field.value = text;
    manual.querySelector("button").addEventListener("click", () => {
      manual.remove();
      row.querySelector(".vm-dir-copy").focus();
    });
    row.after(manual);
    field.focus();
    field.select();
  }

  let timeout;
  directory.addEventListener("click", event => {
    const area = event.target.closest("[data-area]");
    if (area) {
      select.value = area.dataset.area;
      refresh();
    }
    const button = event.target.closest(".vm-dir-copy");
    if (!button) return;
    directory.querySelector(".vm-dir-manual")?.remove();
    const row = button.closest(".vm-dir-row");
    const text = installPrompt(row);
    clearTimeout(timeout);
    message.textContent = "";
    if (!navigator.clipboard?.writeText) {
      showPrompt(row, text);
      return;
    }
    navigator.clipboard.writeText(text).then(() => {
      message.textContent = zh() ? `已复制 ${row.id} 的安装指令` : `Copied install prompt for ${row.id}`;
      timeout = setTimeout(() => { message.textContent = ""; }, 2600);
    }, () => showPrompt(row, text));
  });

  empty.querySelector("[data-reset]").addEventListener("click", () => {
    query.value = "";
    select.value = "";
    refresh();
    query.focus();
  });
  select.addEventListener("change", refresh);
  query.addEventListener("input", refresh);
  document.addEventListener("vm:langchange", localize);
  const params = new URLSearchParams(location.search);
  const initialArea = params.get("area");
  if (areas.some(button => button.dataset.area === initialArea)) select.value = initialArea;
  query.value = params.get("q") || "";
  localize();
  filters.hidden = toolbar.hidden = false;
  directory.querySelectorAll(".vm-dir-copy").forEach(button => { button.hidden = false; });
  directory.classList.add("vm-dir-ready");
})();
