<div align="center">
  <a href="https://verymath.github.io/">
    <img src="assets/img/VeryMathlogo.png" alt="VeryMath" width="112">
  </a>

  <h1>VeryMath</h1>
  <p><strong>Advancing mathematical research, together with AI.</strong></p>
  <p>Reusable research Skills · Verifiable evidence · Collaborative workflows</p>

  <p>
    <a href="https://verymath.github.io/"><strong>Explore the website</strong></a>
    &nbsp;·&nbsp;
    <a href="https://verymath.github.io/#research">Research tools</a>
    &nbsp;·&nbsp;
    <a href="https://verymath.github.io/handbook/HANDBOOK.html">English handbook</a>
    &nbsp;·&nbsp;
    <a href="https://verymath.github.io/handbook/HANDBOOK.zh-CN.html">中文手册</a>
  </p>

  <p>
    <a href="https://verymath.github.io/"><img src="https://img.shields.io/badge/Website-Live-922A3D?style=flat-square" alt="Live website"></a>
    <a href="https://github.com/VeryMath/verymath.github.io/stargazers"><img src="https://img.shields.io/github/stars/VeryMath/verymath.github.io?style=flat-square&logo=github" alt="GitHub stars"></a>
    <a href="LICENSE"><img src="https://img.shields.io/github/license/VeryMath/verymath.github.io?style=flat-square" alt="MIT license"></a>
    <a href="https://verymath.github.io/handbook/HANDBOOK.zh-CN.html"><img src="https://img.shields.io/badge/Docs-English%20%7C%20%E4%B8%AD%E6%96%87-555?style=flat-square" alt="English and Chinese documentation"></a>
  </p>
  <p><a href="#中文简介">中文简介 ↓</a></p>
</div>

---

## Mathematics deserves a research workflow you can inspect

A mathematical result involves more than its final answer: the assumptions, source material, computation, proof obligations, and review process all matter.

**VeryMath** is an open-source ecosystem for AI-assisted mathematical research. It brings together reusable **Skills for coding agents**, mathematical computing and formalization workflows, and tools for longer-running research and teaching projects.

Our aim is to make mathematical work **reusable, verifiable, and collaborative**—with people responsible for reviewing the evidence and deciding what to trust.

> **About this repository:** `VeryMath/verymath.github.io` hosts the public website, project directory, and bilingual handbook. The research Skills and applications are maintained in their own linked repositories.

## Explore VeryMath

| AI4Math Skills | Research workspace | Learning & teaching |
| --- | --- | --- |
| **[AI4Math Skills](https://verymath.github.io/#research)** — task-oriented workflows for paper reading, modeling, experiments, formal proofs, and research writing. | **[co-mathematician](https://github.com/VeryMath/co-mathematician)** — a repository-backed workspace for research goals, parallel workstreams, reviews, and working papers. | **[Textbook Copilot](https://github.com/VeryMath/VeryMath-textbook-copilot)** — a Windows/macOS application for reading textbooks and generating explanations, exercises, knowledge graphs, and slides. |
| [Browse the Skill directory](https://verymath.github.io/#tools) | [Explore the project](https://github.com/VeryMath/co-mathematician) | [Download a desktop release](https://github.com/VeryMath/VeryMath-textbook-copilot/releases) |

<table>
  <tr>
    <td align="center" width="50%">
      <a href="https://github.com/VeryMath/co-mathematician">
        <img src="assets/img/research-manuscript.webp" alt="Mathematical research manuscript and geometric surface" width="100%">
      </a>
      <br><sub><b>Research workspace</b> · Research with traceable steps</sub>
    </td>
    <td align="center" width="50%">
      <a href="https://github.com/VeryMath/VeryMath-textbook-copilot">
        <img src="assets/img/textbook-learning.webp" alt="Open mathematics textbook with formulas and a geometric figure" width="100%">
      </a>
      <br><sub><b>Textbook Copilot</b> · Learn and teach with your own materials</sub>
    </td>
  </tr>
</table>

### The Skill collection

Choose the repository that matches your next research task. Each project contains its own usage instructions and dependencies.

| Research task | Repository | What it helps you do |
| --- | --- | --- |
| Read papers | [AI4Math-Paper-Reading](https://github.com/VeryMath/AI4Math-Paper-Reading) | Trace theorem dependencies, study mathematical arguments, extract reusable reading workflows. |
| Model and optimize | [AI4Math-Optimization](https://github.com/VeryMath/AI4Math-Optimization) | Formulate optimization problems, select solvers, examine numerical results. |
| Compute and experiment | [AI4Math-Computational-Mathematics](https://github.com/VeryMath/AI4Math-Computational-Mathematics) | Gather numerical and symbolic evidence through executable experiments. |
| Formalize proofs | [AI4Math-Lean-Agents](https://github.com/VeryMath/AI4Math-Lean-Agents) | Prepare Lean 4 projects, inspect proof obligations, repair and check proofs. |
| Explore problems | [AI4Math-Auto-Research](https://github.com/VeryMath/AI4Math-Auto-Research) | Structure mathematical questions and coordinate bounded research workflows. |
| Iterate on candidates | [AI4Math-Evolving](https://github.com/VeryMath/AI4Math-Evolving) | Run evaluation-driven experiments and refine candidates or Skills. |
| Write research | [AI4Math-Writing](https://github.com/VeryMath/AI4Math-Writing) | Draft mathematical papers with sources, review obligations, and LaTeX checks. |

Additional tools: [SageMath Skill](https://github.com/VeryMath/AI4Math-Sagemath-skill) · [AI4Math-MathTool](https://github.com/VeryMath/AI4Math-MathTool) · [All VeryMath repositories](https://github.com/orgs/VeryMath/repositories)

## Get started

### 1. Pick a research task

Visit the **[Research & Tools directory](https://verymath.github.io/#research)** or choose a repository above. If you are new to the ecosystem, paper reading is a useful starting point.

### 2. Install a Skill using your coding agent

VeryMath Skills are designed for coding agents such as **Codex, Claude Code, OpenCode, and Cursor** that can read local files and execute terminal commands. Send the following request to an agent with access to your working environment:

```text
Please install VeryMath's math-paper-reading Skill.

Repository: https://github.com/VeryMath/AI4Math-Paper-Reading
Branch: main
Skill directory: skills/math-paper-reading

1. Clone or update the repository.
2. Read the repository README and the Skill's SKILL.md.
3. Install or link the Skill using this agent's supported Skill directory.
4. Preserve any required supporting files.
5. Verify that the agent can discover the installed Skill.
6. Report the installation path and give me a small test task.
```

Then test it with a mathematical paper you are studying, for example:

```text
Use math-paper-reading to analyze this paper.
List the main theorem, its assumptions, the lemmas it depends on,
and any proof steps that need closer verification.
Keep claims tied to the source.
```

For agent-specific paths, prerequisites, and the full installation guide, see the **[English handbook](https://verymath.github.io/handbook/HANDBOOK.html)** or **[中文手册](https://verymath.github.io/handbook/HANDBOOK.zh-CN.html)**.

> Skills guide the agent's work; some require separate software such as Lean 4, SageMath, or optimization solvers. Review environment changes and keep credentials outside repositories.

### 3. Build a research process around the evidence

A possible combination of the available workflows:

```mermaid
flowchart LR
    Q["Research question"] --> L["Paper reading"]
    L --> C["Modeling & computation"]
    C --> V["Proof & verification"]
    V --> W["Writing & review"]
    V -->|"New evidence"| C
```

The modules can be used independently. For longer-running projects, [co-mathematician](https://github.com/VeryMath/co-mathematician) helps organize goals, workstreams, reports, and reviews in a file-backed research workspace.

## The website repository

This repository contains the public-facing VeryMath website and handbook, including the bilingual project directory and interactive mathematical illustrations.

| Path | Purpose |
| --- | --- |
| [`index.md`](index.md) | Homepage: research entry points, ecosystem overview, news, and contributors |
| [`_data/repositories.json`](_data/repositories.json) | Repository directory content |
| [`_data/contributors.json`](_data/contributors.json) | Contributor profiles shown on the website |
| [`_layouts/`](_layouts) | Jekyll page layouts |
| [`assets/`](assets) | Styles, scripts, illustrations, and supporting assets |
| [`handbook/`](handbook) | English and Chinese user handbooks |
| [`tests/`](tests) | Content, layout, and browser checks |

The website is published through **GitHub Pages / Jekyll**. It supports English and Chinese, responsive layouts, keyboard navigation, and reduced-motion preferences.

### Contribute to the website

Contributions are welcome—from documentation fixes and better project descriptions to accessibility improvements and new, well-documented research resources.

1. For website changes, open an [issue](https://github.com/VeryMath/verymath.github.io/issues) or submit a pull request to this repository.
2. For a Skill, research workflow, or application, work in its corresponding [project repository](https://github.com/orgs/VeryMath/repositories).
3. Keep descriptions accurate, link to primary materials where possible, and include reproducible checks for behavior changes.

Site contributors can run the existing content checks with:

```bash
python3 -m unittest discover -s tests -v
```

The [test instructions](tests/README.md) cover local Jekyll builds and browser motion checks. The [MIT license](LICENSE) applies to this website repository; related projects may use different licenses.

## 中文简介

**VeryMath：与 AI 一起推进数学研究。** 我们希望把论文阅读、数学建模、计算实验、形式化验证和科研写作连接成可复用、可检查、可协作的研究流程。

本仓库维护 [VeryMath 官方网站](https://verymath.github.io/)、[科研工具目录](https://verymath.github.io/#tools) 和[中英文使用手册](https://verymath.github.io/handbook/HANDBOOK.zh-CN.html)。具体 Skill 与应用由各自的 GitHub 仓库维护。

**从这里开始：**

- **科研 Skill**：通过 [AI4Math 工具目录](https://verymath.github.io/#research) 查找论文阅读、优化、数值计算、Lean 4、自动科研与论文写作流程。
- **长期数学项目**：使用 [co-mathematician](https://github.com/VeryMath/co-mathematician) 维护研究问题、任务、证据和审查记录。
- **教材学习与教学**：使用 [VeryMath Textbook Copilot](https://github.com/VeryMath/VeryMath-textbook-copilot)，支持 Windows 与 macOS。

**快速体验**：打开你使用的 Coding Agent，告诉它安装 [AI4Math-Paper-Reading](https://github.com/VeryMath/AI4Math-Paper-Reading) 的 `skills/math-paper-reading`，并要求它阅读 `SKILL.md`、完成安装检查，再对一篇数学论文生成带来源依据的定理依赖分析。完整操作参考[中文使用手册](https://verymath.github.io/handbook/HANDBOOK.zh-CN.html)。

欢迎通过 [Issues](https://github.com/VeryMath/verymath.github.io/issues) 提出网站建议，也欢迎前往[全部项目](https://github.com/orgs/VeryMath/repositories)参与 Skill、工具和科研流程的建设。

---

<div align="center">
  <p><strong>Make mathematical research easier to reproduce, inspect, and build upon.</strong></p>
  <p>If VeryMath is useful to your research or teaching, <a href="https://github.com/VeryMath/verymath.github.io"><strong>star this repository</strong></a> and share it with fellow mathematicians.</p>
  <p><a href="https://verymath.github.io/">Website</a> · <a href="https://github.com/orgs/VeryMath/repositories">Projects</a> · <a href="https://verymath.github.io/handbook/HANDBOOK.html">Handbook</a> · <a href="https://github.com/VeryMath/verymath.github.io/issues">Contribute</a></p>
</div>
