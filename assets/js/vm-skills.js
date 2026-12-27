(() => {
  "use strict";

  const directory = document.querySelector(".vm-directory");
  const one = selector => directory.querySelector(selector);
  const all = selector => [...directory.querySelectorAll(selector)];
  const query = one("#vm-dir-query");
  const area = one(".vm-dir-select");
  const task = one("#vm-dir-task");
  const direction = one("#vm-dir-direction");
  const selections = { area, task, direction };
  const grid = one(".vm-dir-grid");
  const table = one("#vm-dir-table");
  const expand = one("[data-expand]");
  const info = one(".vm-dir-guide p");
  const message = one(".vm-dir-message");
  const zh = () => document.documentElement.dataset.vmLang === "zh";
  const t = (cn, en) => zh() ? cn : en;
  const localized = (row, selector) => row.querySelector(selector + " .lang-" + t("zh", "en")).textContent.trim();
  const normalize = text => text.normalize("NFKC").toLowerCase()
    .replace(/([a-z0-9])([\u3400-\u9fff])/g, "$1 $2")
    .replace(/([\u3400-\u9fff])([a-z0-9])/g, "$1 $2")
    .replace(/[-_\s]+/g, " ").trim();
  const groups = all("tbody").map(body => ({
    body,
    items: [...body.querySelectorAll(".vm-dir-row")].map(row => {
      const labels = selector => [...row.querySelectorAll(selector + " > span")].map(span => normalize(span.textContent));
      const titles = [normalize(row.id), ...labels(".vm-dir-name")];
      const aliases = row.dataset.aliases.split("|").map(normalize);
      const purposes = labels(".vm-dir-purpose");
      const fields = row.dataset.directions.split(" ");
      const tasks = row.dataset.tasks.split(" ");
      const names = [...direction.options].filter(option => fields.includes(option.value))
        .flatMap(option => [option.dataset.zh, option.dataset.en]);
      const content = selector => row.querySelector(selector).textContent;
      return {
        row, body, titles, aliases, purposes, tasks, fields,
        reason: row.querySelector(".vm-dir-why"), needs: row.querySelector(".vm-dir-needs"),
        terms: [
          [normalize([...titles, ...aliases].join(" ")), 12],
          [normalize(row.dataset.keywords), 10],
          [normalize(purposes.join(" ")), 7],
          [normalize(content(".vm-dir-inputs")), 5],
          [normalize(content(".vm-dir-question")), 4],
          [normalize([body.dataset.terms, body.dataset.repo, ...names].join(" ")), 2],
          [normalize(content(".vm-dir-runtime")), 1],
        ],
      };
    }),
  }));
  const items = groups.flatMap(group => group.items);
  let expanded = false;

  // 分开索引名称和用途，避免一个词在同一条记录中重复出现时反复计分。
  const ignored = new Set(("the for and can how are with find show use please help need want this that from " +
    "我想 帮我 请用 如何 数学 研究 问题 一个 一下 一篇 哪些 什么 能否 怎样 可以 需要 帮忙").split(" "));
  function tokens(text) {
    const terms = new Set();
    for (const match of text.matchAll(/[\p{Script=Han}]+|[a-z0-9]{2,}/gu)) {
      const word = match[0];
      if (ignored.has(word)) continue;
      if (/^[a-z0-9]/.test(word)) {
        terms.add(word);
      } else {
        for (let i = 0; i + 1 < word.length; i++) {
          const pair = word.slice(i, i + 2);
          if (!ignored.has(pair)) terms.add(pair);
        }
      }
    }
    return [...terms];
  }

  function score(item, text, words, featured) {
    let score = task.value && item.tasks[0] === task.value ? 1 : 0;
    const evidence = [];
    if (!text) {
      const position = featured.indexOf(item.row.id);
      if (position >= 0) score = 10 - position;
      return { item, score, evidence };
    }
    const phrase = [...item.titles, ...item.aliases].find(name => name.length >= 3 && text.includes(name));
    if (phrase) {
      score += 80 + phrase.length;
      evidence.push(phrase);
    }
    for (const word of words) {
      const hit = item.terms.find(([field]) => /^[a-z0-9]/.test(word)
        ? new RegExp("\\b" + word + "\\b").test(field)
        : field.includes(word));
      if (hit) {
        score += hit[1];
        evidence.push(word);
      }
    }
    // 短查询保留全部关键字。长句需要有可解释的词组或多个具体匹配。
    if (!phrase && (!evidence.length || evidence.length < Math.min(2, words.length))) return null;
    return { item, score, evidence };
  }

  function matches() {
    const text = normalize(query.value);
    const eligible = item => (!area.value || area.value === item.body.dataset.group)
      && (!task.value || item.tasks.includes(task.value))
      && (!direction.value || item.fields.includes(direction.value));
    if (text) {
      // 准确 ID、双语名、旧名称和完整用途依次优先。已指定的入口不跨筛选范围替换。
      for (const field of ["titles", "aliases", "purposes"]) {
        const exact = items.filter(item => item[field].includes(text));
        if (exact.length) {
          return exact.filter(eligible).map(item => ({ item, exact: field, evidence: [] }));
        }
      }
    }
    const words = tokens(text);
    const featured = task.value ? task.selectedOptions[0].dataset.featured.split(" ") : [];
    return items.filter(eligible).map(item => score(item, text, words, featured))
      .filter(Boolean).sort((a, b) => b.score - a.score);
  }

  function explain(match) {
    const reasons = [];
    if (match.exact === "titles") reasons.push(t("名称或 ID 一致", "Exact name or ID"));
    if (match.exact === "aliases") reasons.push(t("别名一致", "Exact alias"));
    if (match.exact === "purposes") reasons.push(t("用途一致", "Exact purpose"));
    if (match.evidence.length) {
      reasons.push(t("匹配 ", "Matched ") + [...new Set(match.evidence)].slice(0, 3).join(" · "));
    }
    for (const selector of [task, direction]) {
      if (selector.value) reasons.push(selector.selectedOptions[0].textContent);
    }
    return reasons.join(" · ");
  }

  function filter() {
    const results = matches();
    const ranked = Boolean(query.value.trim() || task.value || direction.value);
    const limited = ranked && results.length > 3;
    const shown = limited && !expanded ? results.slice(0, 3) : results;
    const rank = new Map(shown.map((match, i) => [match.item, i]));
    const order = item => rank.get(item) ?? Infinity;
    const groupOrder = group => Math.min(...group.items.map(order));
    for (const group of [...groups].sort((a, b) => groupOrder(a) - groupOrder(b))) {
      const { body } = group;
      body.hidden = !Number.isFinite(groupOrder(group));
      for (const item of [...group.items].sort((a, b) => order(a) - order(b))) {
        const { row, reason, needs } = item;
        if (row.hidden && !rank.has(item)) continue;
        row.hidden = !rank.has(item);
        reason.hidden = row.hidden || !ranked;
        needs.hidden = reason.hidden;
        if (!reason.hidden) reason.textContent = explain(shown[order(item)]);
        if (!row.hidden) body.append(row);
      }
      if (!body.hidden) table.append(body);
    }
    for (const button of all("[data-area]")) {
      button.setAttribute("aria-pressed", String(button.dataset.area === area.value));
    }
    const total = results.length;
    one(".vm-dir-found").textContent = !ranked && !area.value ? "" :
      t(shown.length + " / " + total + " 项", shown.length + " of " + total);
    one(".vm-dir-empty").hidden = total !== 0;
    expand.hidden = !limited;
    expand.textContent = expanded ? t("只看前三项", "Show top three") :
      t("查看全部 " + total + " 项", "Show all " + total + " matches");
    expand.setAttribute("aria-expanded", String(expanded));
    const picked = task.selectedOptions[0];
    info.textContent = task.value ? t(picked.dataset.hintZh, picked.dataset.hintEn) :
      t("学习模式先看例子，研究模式先核对假设。两种模式使用相同的核验条件。",
        "Learn starts with examples. Research starts with assumptions. Both use the same checks.");
  }

  function refresh() {
    one(".vm-dir-manual")?.remove();
    filter();
    if (location.protocol !== "file:") {
      const url = new URL(location.href);
      url.hash = "";
      const values = { q: query.value.trim(), area: area.value, task: task.value, direction: direction.value,
        mode: directory.dataset.mode === "research" ? "research" : "", all: expanded ? "1" : "" };
      for (const [key, value] of Object.entries(values)) {
        if (value) url.searchParams.set(key, value);
        else url.searchParams.delete(key);
      }
      history.replaceState(null, "", url);
    }
    if (grid.getBoundingClientRect().top < 0) grid.scrollIntoView({ block: "start" });
  }

  function localize() {
    one(".vm-dir-manual")?.remove();
    document.title = t("技能总览", "Skill Directory") + " | VeryMath";
    query.placeholder = t("描述任务，或输入 Skill 名称", "Describe your task or enter a Skill name");
    for (const option of all("option")) option.textContent = t(option.dataset.zh, option.dataset.en);
    for (const node of all("[data-label-en]")) {
      node.setAttribute("aria-label", t(node.dataset.labelZh, node.dataset.labelEn));
    }
    filter();
  }

  function setMode(mode) {
    directory.dataset.mode = mode;
    for (const button of all("[data-mode]")) {
      button.setAttribute("aria-pressed", String(button.dataset.mode === mode));
    }
    // 阅读顺序与键盘访问顺序一致，两种说明共用同一份核验条件。
    for (const sample of all(".vm-dir-sample")) {
      const reference = sample.querySelector(mode === "research" ? ".vm-dir-question" : "[data-copy='update']");
      const checks = sample.querySelector("dl");
      if (checks.nextElementSibling !== reference) sample.insertBefore(checks, reference);
    }
  }

  function promptFor(row, action) {
    const id = row.id;
    const { path, version, channel } = row.dataset;
    const { repo, revision } = row.closest("tbody").dataset;
    const url = "https://github.com/VeryMath/" + repo;
    if (action === "example") {
      return [
        t("使用 " + id + "。", "Use " + id + "."),
        localized(row, ".vm-dir-focus.vm-" + directory.dataset.mode),
        localized(row, ".vm-dir-question"),
        t("请按以下条件核对。", "Check against these criteria. ") + localized(row, ".vm-dir-check"),
        t("请排除以下情况。", "Reject this outcome. ") + localized(row, ".vm-dir-exclude"),
      ].join("\n");
    }
    const deps = [...row.querySelectorAll(".vm-dir-dependencies code")].map(node => node.textContent);
    const cards = row.querySelector(".vm-dir-cards");
    const source = [
      url + " · " + path + "/SKILL.md · " + version + " (" + channel + ")",
      ...(deps.length ? [t("保留仓库内依赖 ", "Keep shared dependencies ") + deps.join(", ")] : []),
      ...(cards ? [t("单独核对原型卡版本 ", "Verify the card snapshot separately ") + cards.href] : []),
      revision ? "Git " + revision : t(
        "目录尚未记录此版本的发布提交。请先核对来源、版本和路径，缺失时报告原因并停止，不要用其他版本替换。",
        "No published commit is recorded for this version. Check source, version and path first. Stop and explain any mismatch without substituting another revision."),
    ];
    if (action === "update") {
      return [
        t("只读检查 " + id + " 可用的更新。", "Check for updates to " + id + " in read-only mode."),
        ...source,
        t("核对现有任务记录、verymath.lock.json、版本清单和本地修改。分别列出目录、执行依赖、检查器和数学结果的影响。",
          "Check task records, verymath.lock.json, the manifest and local edits. Separate catalog, dependency, checker and mathematical impacts."),
        t("列出受影响的任务、需复算的示例和证据缺口。离线时标明上游状态未知。保持本地文件、任务与项目版本不变。",
          "List affected tasks, reruns and missing evidence. Mark upstream status unknown when offline. Leave files, tasks and project versions unchanged."),
      ].join("\n");
    }
    return [
      t("请检查并准备安装 VeryMath 的 " + id + "。", "Check and prepare to install the VeryMath Skill " + id + "."),
      ...source,
      channel === "preview" ? t("这是预览版。请说明限制，等我明确同意后再采用。",
        "This is a preview. Explain limitations and wait for my explicit approval before adopting it.") : "",
      t("读取 README、scripts/skill-version.json 和目标 SKILL.md，保留完整 Git 仓库和递归依赖，仅向当前 Agent 登记指定入口。",
        "Read the README, scripts/skill-version.json and target SKILL.md. Keep the complete Git checkout and recursive dependencies. Register only this entry with the current agent."),
      t("先核对项目固定记录与本地修改。覆盖、升级、联网服务及额外依赖需先确认。分开报告宿主发现、scripts/check_skill_version.py 核验、运行条件与示例执行。",
        "Check project pins and local edits. Ask before overwrites, upgrades, external services or extra dependencies. Report host discovery, scripts/check_skill_version.py verification, runtime readiness and example execution separately."),
      localized(row, ".vm-dir-runtime"),
    ].filter(Boolean).join("\n");
  }

  function showPrompt(button, row, text) {
    const manual = one("#vm-dir-manual").content.firstElementChild.cloneNode(true);
    const field = manual.querySelector("textarea");
    field.value = text;
    manual.querySelector("button").addEventListener("click", () => {
      manual.remove();
      button.focus();
    });
    row.after(manual);
    field.focus();
    field.select();
  }

  let timeout;
  directory.addEventListener("click", event => {
    const target = event.target.closest("button, a");
    if (!target) return;
    if (target.matches("a[href^='#example-']")) one(target.hash).open = true;
    if (target.matches("[data-area]")) {
      area.value = target.dataset.area;
      expanded = false;
      refresh();
    }
    if (target.matches("[data-mode]")) {
      setMode(target.dataset.mode);
      refresh();
    }
    if (target.matches("[data-reset]")) {
      for (const picker of Object.values(selections)) picker.value = "";
      query.value = "";
      expanded = false;
      refresh();
      query.focus();
    }
    if (target === expand) {
      expanded = !expanded;
      refresh();
    }
    if (!target.dataset.copy) return;
    one(".vm-dir-manual")?.remove();
    const row = target.closest(".vm-dir-row");
    const text = promptFor(row, target.dataset.copy);
    clearTimeout(timeout);
    message.textContent = "";
    if (!navigator.clipboard?.writeText) {
      showPrompt(target, row, text);
      return;
    }
    navigator.clipboard.writeText(text).then(() => {
      message.textContent = t("已复制 ", "Copied ") + row.id;
      timeout = setTimeout(() => { message.textContent = ""; }, 2600);
    }, () => showPrompt(target, row, text));
  });

  const params = new URLSearchParams(location.search);
  for (const [name, picker] of Object.entries(selections)) {
    const value = params.get(name);
    if ([...picker.options].some(option => option.value === value)) picker.value = value;
    picker.addEventListener("change", () => { expanded = false; refresh(); });
  }
  query.value = (params.get("q") || "").slice(0, query.maxLength);
  query.addEventListener("input", () => { expanded = false; refresh(); });
  expanded = params.get("all") === "1";
  setMode(params.get("mode") === "research" ? "research" : "learn");
  document.addEventListener("vm:langchange", localize);
  localize();
  const anchor = document.getElementById(location.hash.slice(1));
  if (anchor?.matches(".vm-dir-example")) anchor.open = true;
  for (const node of all(".vm-dir-filters, .vm-dir-toolbar, .vm-dir-options, .vm-dir-guide, [data-copy]")) {
    node.hidden = false;
  }
  directory.classList.add("vm-dir-ready");
})();
