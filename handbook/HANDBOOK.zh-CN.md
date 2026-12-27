---
layout: default
title: VeryMath 使用手册
lang: zh-CN
permalink: /handbook/HANDBOOK.zh-CN.html
---

# VeryMath 使用手册

[English](/handbook/HANDBOOK.html) · [技能总览](/skills/) · [官网](/)

打开[技能总览](/skills/)，写下想完成的数学任务。例如“我学过函数极限，想知道连续函数列的极限是否连续”。也可以输入准确 ID、中文名、英文名或旧名称。页面先列出最多三个候选，并说明匹配理由、需要的材料和预期成果。按数学方向可以跨仓库查找，选择维护仓库可查看该仓库的全部入口。

选择**学习**先看直观解释、小例子和不成立的情形。选择**研究**先看假设、出处、推导和误差。两种模式保留相同的核验条件。打开某项的示例即可复制题目、查看限制和运行要求。只想理解一个概念时，可在练习核对后结束。

{% include skill-tasks.html language="zh" %}

## 安装与首次核验

Skill 是 Coding Agent 按任务读取的工作说明。你可以只使用一项。选择入口后，点击**复制指令**，把指令发给能读取本机文件和执行命令的 Agent。指令会附上仓库、包名、实际路径、版本与通道。未登记发布提交的候选版本可能还无法从公开仓库安装。遇到版本或路径不符时应报告缺失信息并停止。

1. 先查项目已有的版本记录和本地修改。新项目优先使用已有验证依据的稳定版。预览版需要明确同意。
2. 保留完整的 Git 仓库、共享检查程序和同级依赖。在当前 Agent 支持的位置登记目标入口。内部模块随所属入口使用。更新已有文件、安装其他环境、使用外部服务或产生费用前，先确认影响。
3. 在新会话中核对 Agent 找到的 ID 和实际加载的 `SKILL.md` 路径。检查版本、运行依赖和许可后，再用目录中的例题复算。将执行记录、数学复核和第三方复现分别保存。

例如，面对“连续函数列的逐点极限连续”这一说法，先手算 [0,1] 上的 xⁿ 在 x<1 和 x=1 处的极限，再把区间换成 [0,1/2]。若 Agent 没有区分两个区间，要求它列出最大误差或误差上确界。这项核验无需额外安装数学软件。

## 版本检查与更新

在目标仓库根目录使用 Python 3.10+ 和 Git。下例中 `ENTRY` 是选定的 `SKILL.md` 绝对路径，`TASK_DIR` 是位于安装仓库之外、本次研究专用的记录目录。先阅读包内版本说明。

~~~bash
python3 scripts/check_skill_version.py --skill "$ENTRY" --task-dir "$TASK_DIR"
~~~

核对 JSON 中的 `status` 和 `pinned`。已有任务继续使用固定版本。遇到 `task_version_changed` 时暂停使用已改变的文件，先恢复原版本。离线运行加 `--offline`，保留上游状态未知的说明。需要由用户选择版本时，确认选定的本地版本后才加 `--pin`。不应删除旧记录来通过检查。

需要比较更新时，复制目录里的**只读更新检查指令**，或在包含两个提交的仓库中执行下列命令。

~~~bash
python3 scripts/check_skill_version.py --report --base "$BASE" --head "$HEAD_COMMIT"
~~~

区分目录信息、方法和依赖、检查程序及可能改变数学结论的变动。记录受影响的课题、应复算的案例和仍未核实的事项。只增加无关入口时，已固定任务可以保持原选择。

### 多个课题独立选择版本

使用 [AI4Math-MathTool](https://github.com/VeryMath/AI4Math-MathTool) 中的 `scripts/verymath.py` 时，先核对其版本和 `scripts/requirements-versions.txt`。在该仓库根目录运行命令。`PROJECT` 指向已有课题目录，`REPO` 指向无本地改动的完整来源仓库，`ID` 是入口 ID。多个来源可重复指定 `--repo`。

~~~bash
python3 scripts/verymath.py plan --project "$PROJECT" --repo "$REPO" --skill "$ID"
~~~

默认读取本地提交。可用 `--ref` 选择确定的提交，或用 `--upstream` 查询上游。只有在同意预览版后才添加 `--allow-preview`。审核返回的变动和检查命令，将返回的 `plan` 文件路径赋给 `PLAN`。候选目录与已选版本分开保存。

~~~bash
python3 scripts/verymath.py stage --project "$PROJECT" --repo "$REPO" --plan "$PLAN"
python3 scripts/verymath.py test --project "$PROJECT" --plan "$PLAN" --run-declared
~~~

核对 `executed` 和 `unexecuted`，并检查原案例、已知失败例及未参与修改的案例。维护检查可能只验证文件结构。需要指定额外检查时，用 `--check "$ID" "$COMMAND"` 提交已审阅的命令。用 `--runtime` 附上环境、原始输入版本、种子和容差记录。只有明确决定采用后才执行以下命令。

~~~bash
python3 scripts/verymath.py apply --project "$PROJECT" --plan "$PLAN" --approve
python3 scripts/verymath.py status --project "$PROJECT"
~~~

项目根目录的 `verymath.lock.json` 保存所选版本。用 `status` 返回的 `entries` 核对 Agent 实际读取的文件。课题版本已改变时重新生成候选记录。开始独立任务可用 `start --project "$PROJECT" --task "$TASK"` 保存当时的选择。下列命令只用于恢复已登记任务。

~~~bash
python3 scripts/verymath.py restore --project "$PROJECT" --repo "$REPO" --task "$TASK"
python3 scripts/verymath.py status --project "$PROJECT" --task "$TASK"
~~~

恢复时缺少旧对象，应先报告缺失，获准联网后可用 `--fetch` 取回原提交。撤销某个安装入口时，先核对路径和使用它的任务，只移除相应宿主登记，保留源仓库、项目记录和旧结果。

## 按仓库浏览

本页与官网目录使用同一份双语资料。目录核对日期为 {{ site.data.skill_sources.checked_on }}。展开条目后可查看版本和任务说明，再进入示例。目录登记、可用依赖、算例执行、数学复核、独立复现和正式发布需要分别查证。

{% include skill-index.html language="zh" %}

## 研究项目与教材学习

### Co-Math

[Co-Mathematician](https://github.com/VeryMath/co-mathematician) 可选用于多人或长期研究。Coding Agent 组织证明、计算、文献与审阅，Co-Math 保存目标、状态、来源和证据。未决步骤、失败尝试和独立评审保存在项目中。工作稿位于 `workspace/final/working_paper.md`。

~~~text
请从 VeryMath/co-mathematician 安装 Co-Math，创建名为“连续函数列的极限”的独立课题。
返回课题路径并保留原问题，先不要启动研究。
~~~

用 Agent 打开该课题目录，确认当前版本支持 `skill-source` 后，可按下例登记获准使用的完整仓库。将 `REPO` 指向该仓库的根目录。登记结果、宿主发现和运行环境分开核对。

~~~bash
co-math skill-source add --repo "$REPO"
co-math refresh-skills
co-math suggest-skills --query "把猜想改成能检查的题目"
~~~

见[项目说明](https://github.com/VeryMath/co-mathematician/blob/main/README.zh-CN.md)和[Skill 接入说明](https://github.com/VeryMath/co-mathematician/blob/main/docs/skills-integration.md)。在新会话中打开课题目录，说“继续这个 Co-Math 项目”即可恢复工作。

### VeryMath 智慧教材

在 [VeryMath 智慧教材](https://github.com/VeryMath/VeryMath-textbook-copilot) 导入教材 PDF，按章节阅读、提问、生成练习与提示、组织知识图谱和制作 Beamer 课件。可附加讲义、习题解答和参考文献。教材与课程记录默认保存到本机 `~/.course-copilot/`。使用远程模型时，本次任务所需的教材片段、图片和对话会发给所选服务。

macOS Apple Silicon 和 Windows 可使用[桌面安装包](https://github.com/VeryMath/VeryMath-textbook-copilot/releases)。源码部署需要 Node.js 22.13 或以上。课件编译需要 XeLaTeX、Beamer、ctex 和中文字体。扫描件 OCR 需要 Tesseract、所需语言包及 Poppler。

~~~text
请阅读 VeryMath/VeryMath-textbook-copilot 仓库的 skills/verymath-install/SKILL.md，
检查运行环境，列出需要安装的依赖，确认后配置课程 Skill 并启动本机服务，返回访问地址。
~~~

启动后导入 PDF，在工作区设置中选择服务和模型，自行填写凭据。自定义接口另填 Base URL。密钥留在本地配置中。参见[用户手册](https://github.com/VeryMath/VeryMath-textbook-copilot/blob/main/docs/user-guide.md)、[架构说明](https://github.com/VeryMath/VeryMath-textbook-copilot/blob/main/docs/architecture.md)和[课程 Skill 开发](https://github.com/VeryMath/VeryMath-textbook-copilot/blob/main/docs/skill-development.md)。
