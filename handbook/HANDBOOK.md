---
layout: default
title: VeryMath Handbook
lang: en
permalink: /handbook/HANDBOOK.html
---

# VeryMath Handbook

[中文说明](/handbook/HANDBOOK.zh-CN.html) · [Skill directory](/skills/) · [Home](/)

Open the [Skill directory](/skills/) and describe the mathematics you want to do. For example, “I know limits and want to understand whether limits of continuous functions are continuous.” You can also enter an ID, a Chinese or English name, or a former name. The first three suggestions explain why they match, what to bring and what you can expect. Filter by mathematical field across repositories, or select a repository to browse its entries.

Choose **Learn** for intuition, a small example and a case that fails. Choose **Research** for assumptions, sources, derivations and errors. The same checks apply in both modes. Expand an example to copy the task and read its limitations and runtime requirements. If understanding a concept is your goal, you can stop once you have checked the exercise.

{% include skill-tasks.html language="en" %}

## Installation and first checks

A Skill gives your coding agent instructions for a task. It can be used on its own. Select **Copy prompt** beside a Skill and send the text to an agent that can read local files and run commands. The prompt includes the repository, package ID, entry path, version and channel. A candidate with no published commit may be unavailable in the public repository. If the path or version is missing, stop and report the discrepancy.

1. Check project pins and local edits. For a new project, prefer a stable release with verification evidence. A preview requires explicit approval.
2. Keep the full Git checkout, shared checker and sibling dependencies together. Register the chosen entry in a location supported by your agent. Internal modules are loaded through their parent. Review overwrites, extra installations, external services and costs before approving them.
3. In a new session, check which ID and `SKILL.md` path your agent actually loads. Verify the version, runtime and license before running the example. Keep execution logs, mathematical checks and independent replication evidence separate.

For example, test the claim that the pointwise limit of continuous functions is continuous. Find the limit of xⁿ on [0,1] separately for x<1 and x=1, then repeat on [0,1/2]. Ask for the maximum or supremum error if the explanation overlooks the domain. This check can be done by hand.

## Version checks and updates

Use Python 3.10+ and Git from the target repository root. Set `ENTRY` to the absolute path of the selected `SKILL.md` and `TASK_DIR` to a record directory dedicated to this task outside the installation. Read the version instructions in the package first.

~~~bash
python3 scripts/check_skill_version.py --skill "$ENTRY" --task-dir "$TASK_DIR"
~~~

Inspect `status` and `pinned` in the JSON. Continue an existing task with its recorded version. On `task_version_changed`, stop using the changed files and restore the original version. Use `--offline` when disconnected and mark upstream status unknown. Use `--pin` only after confirming the selected local version when a choice is needed. Keep existing task records intact.

Copy the directory’s **read-only update check** or compare two commits available in the checkout.

~~~bash
python3 scripts/check_skill_version.py --report --base "$BASE" --head "$HEAD_COMMIT"
~~~

Separate catalog edits, method and dependency changes, checker changes and potential mathematical impact. Record affected projects, examples requiring a rerun and missing evidence. Adding an unrelated entry can leave existing tasks on their recorded selection.

### Separate versions for different projects

For `scripts/verymath.py` in [AI4Math-MathTool](https://github.com/VeryMath/AI4Math-MathTool), check the tool version and `scripts/requirements-versions.txt` first. Run these commands from that repository root. Set `PROJECT` to an existing project, `REPO` to a clean full checkout of the source repository and `ID` to a public Skill ID. Repeat `--repo` for multiple sources.

~~~bash
python3 scripts/verymath.py plan --project "$PROJECT" --repo "$REPO" --skill "$ID"
~~~

The default is local. Select a specific commit with `--ref` or query upstream with `--upstream`. Add `--allow-preview` only after approving the preview. Review the changes and check commands, then set `PLAN` to the returned `plan` file path. Staging keeps candidates separate from the current version.

~~~bash
python3 scripts/verymath.py stage --project "$PROJECT" --repo "$REPO" --plan "$PLAN"
python3 scripts/verymath.py test --project "$PROJECT" --plan "$PLAN" --run-declared
~~~

Inspect `executed` and `unexecuted`. Check the original example, a known failure and a case held out during revision. A maintenance command may check only file structure. Supply a reviewed custom command with `--check "$ID" "$COMMAND"` in a separate test run. Attach environment details, input versions, seeds and tolerances with `--runtime`. Run the following only after deciding to adopt the selection.

~~~bash
python3 scripts/verymath.py apply --project "$PROJECT" --plan "$PLAN" --approve
python3 scripts/verymath.py status --project "$PROJECT"
~~~

The project root contains `verymath.lock.json`. Compare `entries` from `status` with the files loaded by your agent. Regenerate the plan if the project revision has changed. To record the current selection for a new task, use `start --project "$PROJECT" --task "$TASK"`. The following commands restore a recorded task.

~~~bash
python3 scripts/verymath.py restore --project "$PROJECT" --repo "$REPO" --task "$TASK"
python3 scripts/verymath.py status --project "$PROJECT" --task "$TASK"
~~~

If an object is missing, report it first. With permission to use the network, `--fetch` can retrieve the original commit. To uninstall an entry, check its resolved path and dependent tasks. Remove only the host registration and keep the repository, records and old results.

## Browse by repository

This index uses the same bilingual data as the directory. Catalog checked {{ site.data.skill_sources.checked_on }}. Expand a repository for versions and tasks, then open a linked example. Registration, runtime readiness, example execution, mathematical review, independent replication and publication each require separate evidence.

{% include skill-index.html language="en" %}

## Research projects and textbook learning

### Co-Math

[Co-Mathematician](https://github.com/VeryMath/co-mathematician) is optional for collaborative or long-running research. Your coding agent organizes proofs, computations, literature and review. Co-Math records goals, progress, sources and evidence. Keep open steps, failed attempts and independent reviews in the project. The working paper is at `workspace/final/working_paper.md`.

~~~text
Install Co-Math from VeryMath/co-mathematician and create an independent project
called “Limits of continuous functions”. Return its path and preserve the original
question. Wait before starting the research.
~~~

Open the project in your agent. Once you confirm that the installed version supports `skill-source`, register an approved full repository with `REPO` set to its root. Verify project registration, host discovery and runtime readiness separately.

~~~bash
co-math skill-source add --repo "$REPO"
co-math refresh-skills
co-math suggest-skills --query "Turn this conjecture into a testable question"
~~~

See the [project guide](https://github.com/VeryMath/co-mathematician) and [Skill integration instructions](https://github.com/VeryMath/co-mathematician/blob/main/docs/skills-integration.md). Open the project directory in a new session and say “Continue this Co-Math project.”

### VeryMath Textbook Copilot

Import a textbook PDF into [VeryMath Textbook Copilot](https://github.com/VeryMath/VeryMath-textbook-copilot). Read chapters, ask questions, generate exercises and hints, explore knowledge graphs and prepare Beamer slides. You can attach handouts, solutions and references. Textbooks and course records default to `~/.course-copilot/` on your machine. Remote models receive excerpts, images and conversation context needed for the current task.

[Desktop installers](https://github.com/VeryMath/VeryMath-textbook-copilot/releases) are available for Apple Silicon macOS and Windows. Source deployments require Node.js 22.13 or later. Slide generation uses XeLaTeX, Beamer, ctex and CJK fonts. OCR uses Tesseract, the relevant language packs and Poppler.

~~~text
Read skills/verymath-install/SKILL.md in VeryMath/VeryMath-textbook-copilot.
Check my environment and list required installations. After approval, configure
the course Skills, start the local service and return the address.
~~~

Import a PDF and select the service and model in workspace settings. Enter credentials yourself. Custom endpoints also need a base URL. Keep credentials in local configuration. See the [user guide](https://github.com/VeryMath/VeryMath-textbook-copilot/blob/main/docs/user-guide.md), [architecture](https://github.com/VeryMath/VeryMath-textbook-copilot/blob/main/docs/architecture.md) and [course Skill development](https://github.com/VeryMath/VeryMath-textbook-copilot/blob/main/docs/skill-development.md).
