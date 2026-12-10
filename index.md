---
layout: default
title: VeryMath
---

<style>
  :root {
    --vm-ink: #16213d;
    --vm-muted: #5a6680;
    --vm-line: #dfe6f2;
    --vm-red: #b0182f;
    --vm-gold: #c99a2e;
    --vm-blue: #0b4f9c;
    --vm-bg: #f8fbff;
  }

  .vm-page {
    color: var(--vm-ink);
  }

  .vm-page img {
    max-width: 100%;
  }

  .vm-institution-strip {
    display: grid;
    grid-template-columns: minmax(0, 0.95fr) minmax(0, 1.05fr);
    align-items: center;
    justify-content: center;
    gap: 22px;
    margin: -4px -4px 0;
    padding: 2px 8px 18px;
    border-bottom: 1px solid rgba(176, 24, 47, 0.12);
    background: #fff;
  }

  .vm-institution-link {
    display: flex;
    min-width: 0;
    min-height: 58px;
    align-items: center;
    justify-content: center;
    padding: 0 12px;
  }

  .vm-institution-link + .vm-institution-link {
    border-left: 1px solid rgba(11, 79, 156, 0.14);
  }

  .vm-institution-logo {
    display: block;
    width: auto;
    max-width: 100%;
    max-height: 50px;
    object-fit: contain;
  }

  #header_wrap {
    min-height: 260px;
    border-bottom: 4px solid var(--vm-gold);
    background: linear-gradient(135deg, #07183d 0%, #123d7a 58%, #b0182f 100%);
  }

  #header_wrap .inner {
    max-width: 1120px;
    padding: 56px 10px 48px;
  }

  #project_title,
  #project_tagline {
    width: fit-content;
    max-width: 860px;
    color: #fff;
    text-shadow: none;
    background: rgba(7, 24, 61, 0.88);
    box-shadow: 0 14px 36px rgba(0, 0, 0, 0.28);
  }

  #project_title {
    margin: 0;
    padding: 12px 18px 14px;
    border-radius: 8px 8px 0 0;
    letter-spacing: 0;
  }

  #project_tagline {
    margin-top: 0;
    padding: 10px 18px 14px;
    border-top: 1px solid rgba(255, 255, 255, 0.18);
    border-radius: 0 8px 8px 8px;
    font-size: 20px;
    line-height: 1.45;
  }

  #main_content_wrap {
    border: 0;
    background: #f7f9fd;
  }

  #main_content {
    max-width: 1120px;
    padding: 38px 10px 58px;
  }

  #forkme_banner {
    display: none;
  }

  .vm-hero {
    display: flex;
    flex-direction: column;
    gap: 24px;
    margin-bottom: 30px;
    padding: 22px 24px 24px;
    border: 1px solid var(--vm-line);
    border-radius: 8px;
    background:
      linear-gradient(180deg, rgba(248, 251, 255, 0.92), #fff 24%),
      #fff;
    box-shadow: 0 16px 42px rgba(22, 33, 61, 0.08);
  }

  .vm-brand {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: center;
    gap: 12px;
    margin-bottom: 8px;
  }

  .vm-logo {
    width: 58px;
    height: 58px;
    flex: 0 0 58px;
    border-radius: 14px;
    object-fit: contain;
    background: #ffffff;
    box-shadow: 0 10px 24px rgba(47, 140, 214, 0.22);
  }

  .vm-hero-visual {
    display: block;
    width: 100%;
    border-radius: 8px;
    border: 1px solid var(--vm-line);
    box-shadow: 0 18px 46px rgba(22, 33, 61, 0.14);
  }

  .vm-title {
    margin: 0;
    font-size: 42px;
    line-height: 1.06;
    letter-spacing: 0;
  }

  .vm-star-control {
    display: inline-flex;
    min-height: 36px;
    overflow: hidden;
    align-items: stretch;
    border: 1px solid #d0d7de;
    border-radius: 7px;
    color: #24292f;
    font-size: 14px;
    font-weight: 700;
    line-height: 1;
    text-decoration: none;
    background: #fff;
    box-shadow: 0 1px 0 rgba(27, 31, 36, 0.04);
    transition: border-color 120ms ease, box-shadow 120ms ease;
  }

  .vm-star-control:hover {
    border-color: #afb8c1;
    color: #24292f;
  }

  .vm-star-control:focus-visible {
    outline: 3px solid rgba(9, 105, 218, 0.28);
    outline-offset: 2px;
  }

  .vm-star-segment {
    display: inline-flex;
    min-width: 38px;
    align-items: center;
    justify-content: center;
    padding: 0 10px;
  }

  .vm-star-segment + .vm-star-segment {
    border-left: 1px solid #d0d7de;
  }

  .vm-star-github,
  .vm-star-action {
    background: linear-gradient(180deg, #fff 0%, #f6f8fa 100%);
  }

  .vm-star-action {
    gap: 6px;
  }

  .vm-star-control:hover .vm-star-github,
  .vm-star-control:hover .vm-star-action {
    background: #f3f4f6;
  }

  .vm-star-icon {
    display: block;
    width: 16px;
    height: 16px;
  }

  .vm-star-count {
    min-width: 44px;
    color: #24292f;
    font-variant-numeric: tabular-nums;
    background: #fff;
  }

  .vm-subtitle {
    margin: 14px 0 0;
    color: var(--vm-muted);
    font-size: 18px;
    line-height: 1.65;
    text-align: justify;
    text-align-last: left;
  }

  .vm-hero-copy {
    width: 100%;
    max-width: 880px;
    margin: 2px auto 0;
  }

  .vm-actions {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 10px;
    margin-top: 20px;
  }

  .vm-button {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-height: 40px;
    padding: 0 16px;
    border: 1px solid var(--vm-line);
    border-radius: 7px;
    font-weight: 700;
    text-decoration: none;
    background: #fff;
  }

  .vm-button-primary {
    background: var(--vm-red);
    border-color: var(--vm-red);
    color: #fff;
  }

  .vm-language-toggle {
    display: flex;
    justify-content: flex-end;
    gap: 8px;
    margin: 0 0 14px;
  }

  .vm-lang-button {
    min-height: 34px;
    padding: 0 12px;
    border: 1px solid var(--vm-line);
    border-radius: 7px;
    background: #fff;
    color: var(--vm-muted);
    font-weight: 700;
    cursor: pointer;
  }

  .vm-lang-button[aria-pressed="true"] {
    border-color: var(--vm-red);
    background: var(--vm-red);
    color: #fff;
  }

  html[data-vm-lang="zh"] .lang-en {
    display: none;
  }

  html:not([data-vm-lang="zh"]) .lang-zh {
    display: none;
  }

  .vm-section {
    padding: 30px 0 8px;
  }

  .vm-section h2 {
    margin: 0 0 12px;
    font-size: 26px;
    letter-spacing: 0;
  }

  .vm-lead {
    margin: 0 0 18px;
    color: var(--vm-muted);
    line-height: 1.7;
  }

  .vm-contributor-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
    gap: 12px;
  }

  .vm-contributor-card {
    min-width: 0;
    min-height: 154px;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 8px;
    padding: 18px 12px 16px;
    border: 1px solid var(--vm-line);
    border-radius: 8px;
    color: var(--vm-ink);
    text-align: center;
    text-decoration: none;
    background: #fff;
  }

  a.vm-contributor-card {
    transition: border-color 120ms ease, box-shadow 120ms ease, transform 120ms ease;
  }

  a.vm-contributor-card:hover {
    border-color: rgba(11, 79, 156, 0.4);
    color: var(--vm-ink);
    box-shadow: 0 10px 24px rgba(22, 33, 61, 0.1);
    transform: translateY(-2px);
  }

  a.vm-contributor-card:focus-visible {
    outline: 3px solid rgba(9, 105, 218, 0.28);
    outline-offset: 2px;
  }

  .vm-contributor-avatar {
    position: relative;
    width: 64px;
    height: 64px;
    display: grid;
    flex: 0 0 64px;
    place-items: center;
    overflow: hidden;
    border: 1px solid rgba(11, 79, 156, 0.16);
    border-radius: 50%;
    color: var(--vm-blue);
    font-size: 17px;
    font-weight: 800;
    background: var(--vm-bg);
  }

  .vm-contributor-avatar img {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    opacity: 0;
    object-fit: cover;
    background: #fff;
    transition: opacity 120ms ease;
  }

  .vm-contributor-avatar img.vm-contributor-image-loaded {
    opacity: 1;
  }

  .vm-contributor-name {
    max-width: 100%;
    font-weight: 800;
    line-height: 1.35;
    overflow-wrap: anywhere;
  }

  .vm-contributor-handle {
    max-width: 100%;
    color: var(--vm-muted);
    font-size: 13px;
    line-height: 1.3;
    overflow-wrap: anywhere;
  }

  .vm-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 14px;
  }

  .vm-card {
    border: 1px solid var(--vm-line);
    border-radius: 8px;
    padding: 16px;
    background: #fff;
  }

  .vm-card h3 {
    margin: 0 0 8px;
    font-size: 18px;
    letter-spacing: 0;
  }

  .vm-card p,
  .vm-card li {
    color: var(--vm-muted);
    line-height: 1.62;
  }

  .vm-card p {
    margin: 0;
  }

  .vm-meta {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    margin: 12px 0 14px;
  }

  .vm-pill {
    display: inline-flex;
    align-items: center;
    min-height: 26px;
    padding: 0 10px;
    border-radius: 999px;
    background: var(--vm-bg);
    border: 1px solid var(--vm-line);
    color: var(--vm-muted);
    font-size: 13px;
    font-weight: 600;
  }

  .vm-project {
    border-left: 4px solid var(--vm-gold);
  }

  .vm-project-wide {
    grid-column: 1 / -1;
  }

  .vm-repo-list {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 14px;
  }

  .vm-repo-head {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 14px;
    margin-bottom: 8px;
  }

  .vm-repo-title {
    margin: 0;
  }

  .vm-repo-note {
    margin-top: 14px;
    padding: 12px 14px;
    border: 1px dashed var(--vm-line);
    border-radius: 8px;
    background: var(--vm-bg);
    color: var(--vm-muted);
    line-height: 1.62;
  }

  .vm-announcement {
    overflow: hidden;
    border: 1px solid var(--vm-line);
    border-top: 4px solid var(--vm-blue);
    border-radius: 8px;
    background: #fff;
  }

  .vm-announcement + .vm-announcement {
    margin-top: 14px;
  }

  .vm-announcement-main {
    display: grid;
    grid-template-columns: 112px minmax(0, 1fr);
    gap: 20px;
    padding: 20px 22px 18px;
  }

  .vm-announcement-date {
    padding-right: 18px;
    border-right: 1px solid var(--vm-line);
    color: var(--vm-muted);
    font-size: 15px;
    font-weight: 700;
  }

  .vm-announcement-date strong {
    display: block;
    margin-top: 6px;
    color: var(--vm-red);
    font-size: 16px;
    line-height: 1.2;
  }

  .vm-announcement-kicker {
    margin: 0 0 8px;
    color: var(--vm-blue);
    font-size: 13px;
    font-weight: 800;
  }

  .vm-announcement-title {
    max-width: 980px;
    margin: 0 0 8px;
    font-size: 22px;
    line-height: 1.28;
    letter-spacing: 0;
  }

  .vm-announcement-text {
    max-width: 960px;
    margin: 0;
    color: var(--vm-muted);
    font-size: 16px;
    line-height: 1.58;
  }

  .vm-announcement-scope {
    margin-top: 14px;
    padding-top: 12px;
    border-top: 1px solid var(--vm-line);
  }

  .vm-announcement-scope strong {
    display: block;
    margin-bottom: 6px;
    color: var(--vm-ink);
    font-size: 15px;
  }

  .vm-announcement-scope span {
    color: var(--vm-muted);
    font-size: 16px;
    line-height: 1.58;
  }

  .vm-update-repositories {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 10px 20px;
    margin-top: 10px;
  }

  .vm-update-repository {
    min-width: 0;
    padding: 2px 0 2px 12px;
    border-left: 3px solid var(--vm-gold);
  }

  .vm-update-repository h4 {
    margin: 0 0 5px;
    font-size: 14px;
    line-height: 1.4;
  }

  .vm-update-repository h4 a,
  .vm-update-repository li a {
    text-decoration: none;
    overflow-wrap: anywhere;
  }

  .vm-update-repository ul {
    margin: 0;
    padding: 0;
    list-style: none;
  }

  .vm-update-repository li {
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto;
    align-items: baseline;
    gap: 10px;
    padding: 3px 0;
    font-size: 14px;
    line-height: 1.45;
  }

  .vm-update-repository li a {
    font-weight: 750;
  }

  .vm-update-repository li a span {
    color: inherit;
    font-size: inherit;
    line-height: inherit;
  }

  .vm-announcement-scope .vm-update-contributor {
    color: var(--vm-muted);
    font-size: 13px;
    line-height: 1.45;
    white-space: nowrap;
  }

  .vm-announcement-links {
    display: flex;
    flex-wrap: wrap;
    gap: 20px;
    padding: 12px 22px 14px;
    border-top: 1px solid var(--vm-line);
  }

  .vm-announcement-links a {
    font-size: 15px;
    font-weight: 800;
    line-height: 1.4;
    text-decoration: none;
  }

  .vm-route-grid {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 12px;
  }

  .vm-route {
    border-left: 3px solid var(--vm-blue);
  }

  .vm-feature-image {
    margin-top: 8px;
    border-radius: 8px;
    border: 1px solid var(--vm-line);
    box-shadow: 0 16px 40px rgba(22, 33, 61, 0.1);
  }

  .vm-timeline {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 12px;
    margin-top: 14px;
  }

  .vm-step {
    padding: 14px;
    border-top: 3px solid var(--vm-blue);
    background: var(--vm-bg);
    border-radius: 7px;
  }

  .vm-step strong {
    display: block;
    margin-bottom: 6px;
  }

  .vm-step span {
    color: var(--vm-muted);
    line-height: 1.56;
  }

  @media (max-width: 760px) {
    .vm-grid,
    .vm-repo-list,
    .vm-announcement-main,
    .vm-update-repositories,
    .vm-route-grid,
    .vm-timeline {
      grid-template-columns: 1fr;
    }

    .vm-title {
      font-size: 34px;
    }

    .vm-brand {
      gap: 10px;
    }

    .vm-star-control {
      min-height: 34px;
      font-size: 13px;
    }

    .vm-star-segment {
      min-width: 34px;
      padding: 0 8px;
    }

    .vm-star-count {
      min-width: 38px;
    }

    #header_wrap {
      min-height: 230px;
    }

    #header_wrap .inner {
      padding: 56px 10px 42px;
    }

    #project_title {
      font-size: 36px;
    }

    #project_tagline {
      font-size: 17px;
    }

    .vm-logo {
      width: 52px;
      height: 52px;
      flex-basis: 52px;
    }

    .vm-subtitle {
      text-align: left;
    }

    .vm-institution-strip {
      grid-template-columns: 1fr;
      align-items: stretch;
      gap: 8px;
      margin: -2px -2px 0;
      padding: 4px 6px 14px;
    }

    .vm-institution-logo {
      max-height: 44px;
    }

    .vm-institution-link {
      min-height: 44px;
      padding: 0;
    }

    .vm-institution-link + .vm-institution-link {
      border-top: 1px solid rgba(11, 79, 156, 0.12);
      border-left: 0;
      padding-top: 9px;
    }

    .vm-repo-head {
      flex-direction: column;
      gap: 10px;
    }

    .vm-hero {
      padding: 18px;
    }

    .vm-announcement-main {
      gap: 14px;
      padding: 18px;
    }

    .vm-announcement-date {
      padding-right: 0;
      padding-bottom: 12px;
      border-right: 0;
      border-bottom: 1px solid var(--vm-line);
    }

    .vm-announcement-links {
      gap: 12px;
      padding: 14px 18px 16px;
    }

    .vm-announcement-title {
      font-size: 22px;
    }
  }

  @media (max-width: 480px) {
    .vm-brand {
      gap: 8px;
    }

    .vm-title {
      font-size: 30px;
    }

    .vm-logo {
      width: 46px;
      height: 46px;
      flex-basis: 46px;
      border-radius: 12px;
    }

    .vm-star-control {
      min-height: 32px;
    }

    .vm-star-github {
      display: none;
    }

    .vm-star-segment {
      padding: 0 7px;
    }
  }

  @media (max-width: 480px) {
    .vm-contributor-grid {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }

    .vm-contributor-card {
      min-height: 144px;
      padding: 16px 10px 14px;
    }
  }

  @media (max-width: 340px) {
    .vm-contributor-grid {
      grid-template-columns: 1fr;
    }
  }
</style>

<div class="vm-page">
  <div class="vm-language-toggle" aria-label="Language switcher">
    <button class="vm-lang-button" type="button" data-set-lang="en" aria-pressed="true">English</button>
    <button class="vm-lang-button" type="button" data-set-lang="zh" aria-pressed="false">中文</button>
  </div>

  <section class="vm-hero">
    <div class="vm-institution-strip" aria-label="Institution logos">
      <a class="vm-institution-link" href="https://math.ecnu.edu.cn/">
        <img class="vm-institution-logo" src="/assets/img/ecnu-math-school-logo.gif" alt="East China Normal University School of Mathematical Sciences logo">
      </a>
      <a class="vm-institution-link" href="https://klmea.ecnu.edu.cn/">
        <img class="vm-institution-logo" src="/assets/img/klmea-lab-title.png" alt="Key Laboratory of Mathematics and Engineering Applications, Ministry of Education">
      </a>
    </div>

    <div class="vm-hero-copy">
      <div class="vm-brand">
        <img class="vm-logo" src="/assets/img/VeryMathlogo.png" alt="VeryMath logo">
        <h1 class="vm-title">VeryMath</h1>
        <a class="vm-star-control" href="https://github.com/VeryMath/verymath.github.io" target="_blank" rel="noopener noreferrer" aria-label="Star VeryMath on GitHub">
          <span class="vm-star-segment vm-star-github" aria-hidden="true">
            <img class="vm-star-icon" src="https://cdn.jsdelivr.net/npm/@primer/octicons@19.29.2/build/svg/mark-github-16.svg" alt="">
          </span>
          <span class="vm-star-segment vm-star-action">
            <img class="vm-star-icon" src="https://cdn.jsdelivr.net/npm/@primer/octicons@19.29.2/build/svg/star-16.svg" alt="" aria-hidden="true">
            <span>Star</span>
          </span>
          <span class="vm-star-segment vm-star-count" id="vm-star-count" aria-label="Star count loading">—</span>
        </a>
      </div>
      <div>
        <p class="vm-subtitle">
          <span class="lang-en">VeryMath is an open-source platform for AI-assisted mathematical research. We build reusable, verifiable, and collaborative workflows for paper reading, computation, formalization, and research automation.</span>
          <span class="lang-zh">VeryMath 是面向 AI 辅助数学研究的开源平台，致力于构建可复用、可验证、可协作的科研流程，覆盖论文阅读、数学计算、形式化验证与自动化研究。</span>
        </p>
        <div class="vm-actions">
          <a class="vm-button vm-button-primary" href="https://github.com/orgs/VeryMath/repositories"><span class="lang-en">Browse Repositories</span><span class="lang-zh">浏览仓库</span></a>
          <a class="vm-button" href="https://github.com/VeryMath/co-mathematician"><span class="lang-en">Start with co-mathematician</span><span class="lang-zh">从 co-mathematician 开始</span></a>
        </div>
      </div>
    </div>
    <img class="vm-hero-visual" src="/assets/img/VeryMath.jpg" alt="VeryMath AI for Mathematical Research overview">
  </section>

  <section class="vm-section" aria-labelledby="vm-news-title">
    <h2 id="vm-news-title"><span class="lang-en">Updates</span><span class="lang-zh">动态</span></h2>
    <div class="vm-repo-note" id="skill-changelog">
      <strong><span class="lang-en">Skill Changelog</span><span class="lang-zh">Skill 更新记录</span></strong>
      <ul>
        <li><time datetime="2026-12-10">2026.12.10</time> — <span class="lang-en">Fixed the <a href="https://github.com/VeryMath/AI4Math-Evolving/pull/4">evolution project validator</a> and <a href="https://github.com/VeryMath/AI4Math-Optimization/pull/11">optimization examples</a>, unified optimization Skill display names, and submitted <a href="https://github.com/VeryMath/AI4Math-Computational-Mathematics/pull/9">parameter tuning verification</a> improvements.</span><span class="lang-zh">修正<a href="https://github.com/VeryMath/AI4Math-Evolving/pull/4">进化项目验证器</a>和<a href="https://github.com/VeryMath/AI4Math-Optimization/pull/11">优化求解示例</a>，统一优化 Skill 展示名称，并提交<a href="https://github.com/VeryMath/AI4Math-Computational-Mathematics/pull/9">自动调参验证</a>改进。</span></li>
      </ul>
    </div>
    <div class="vm-announcement" id="workbuddy-expert">
      <article class="vm-announcement-main">
        <div class="vm-announcement-date">
          <span>2026.11</span>
          <strong><span class="lang-en">Expert Integration</span><span class="lang-zh">专家接入</span></strong>
        </div>
        <div>
          <p class="vm-announcement-kicker">VeryMath × WorkBuddy</p>
          <h3 class="vm-announcement-title">
            <span class="lang-en">The VeryMath mathematical research expert is now available in WorkBuddy.</span>
            <span class="lang-zh">VeryMath 数学科研专家已上线 WorkBuddy。</span>
          </h3>
          <p class="vm-announcement-text">
            <span class="lang-en">One expert combines 29 mathematical research skills and selects them as needed for paper reading, scientific computing, mathematical modeling, mathematical candidate evolution, Lean formalization, and research writing.</span>
            <span class="lang-zh">一个专家整合 29 项数学科研技能，按任务使用论文阅读、科学计算、数学建模、数学候选演化、Lean 形式化和科研写作方法。</span>
          </p>
          <div class="vm-announcement-scope">
            <strong><span class="lang-en">Get started</span><span class="lang-zh">开始使用</span></strong>
            <span>
              <span class="lang-en">In WorkBuddy's expert market, search for VeryMath or Mathematical Research Expert and summon the expert. Provide a paper, mathematical problem, data, or project materials to start.</span>
              <span class="lang-zh">在 WorkBuddy 的专家市场搜索 VeryMath 或“数学科研专家”，点击“召唤专家”，提供论文、数学问题、数据或项目材料即可开始使用。</span>
            </span>
          </div>
        </div>
      </article>
      <div class="vm-announcement-links">
        <a href="https://www.workbuddy.cn/"><span class="lang-en">WorkBuddy</span><span class="lang-zh">WorkBuddy 官网</span></a>
        <a href="https://www.workbuddy.cn/docs/workbuddy/From-Beginner-to-Expert-Guide/Function-Description/Expert-Center"><span class="lang-en">Expert guide</span><span class="lang-zh">专家使用说明</span></a>
      </div>
    </div>
    <div class="vm-announcement">
      <article class="vm-announcement-main">
        <div class="vm-announcement-date">
          <span>2026.09</span>
          <strong><span class="lang-en">Desktop App</span><span class="lang-zh">桌面应用</span></strong>
        </div>
        <div>
          <p class="vm-announcement-kicker">VeryMath Textbook Copilot</p>
          <h3 class="vm-announcement-title">
            <span class="lang-en">The VeryMath Textbook Copilot desktop app is now available.</span>
            <span class="lang-zh">VeryMath 智慧教材桌面 App 已上线。</span>
          </h3>
          <p class="vm-announcement-text">
            <span class="lang-en">A desktop app is now available on Windows and macOS. Download it, install it, and start using it right away.</span>
            <span class="lang-zh">现已在 Windows 与 macOS 上推出桌面 App，下载安装，轻松使用。</span>
          </p>
          <div class="vm-announcement-scope">
            <strong><span class="lang-en">What you can do</span><span class="lang-zh">能做什么</span></strong>
            <span>
              <span class="lang-en">Use the built-in agent and your LLM API to parse textbooks, explain chapters, and generate quizzes, mind maps, knowledge graphs, and LaTeX slides. Slides require XeLaTeX; OCR requires Tesseract, language data, and Poppler.</span>
              <span class="lang-zh">通过内置 Agent 和你配置的 LLM API 完成教材解析、章节讲解、出题、思维导图、知识图谱和 LaTeX 课件。课件需要 XeLaTeX；OCR 需要 Tesseract、语言包和 Poppler。</span>
            </span>
          </div>
        </div>
      </article>
      <div class="vm-announcement-links">
        <a href="https://github.com/VeryMath/VeryMath-textbook-copilot/releases"><span class="lang-en">Download</span><span class="lang-zh">下载安装包</span></a>
        <a href="https://github.com/VeryMath/VeryMath-textbook-copilot"><span class="lang-en">Repository</span><span class="lang-zh">仓库</span></a>
      </div>
    </div>
    <div class="vm-announcement">
      <article class="vm-announcement-main">
        <div class="vm-announcement-date">
          <span>2026.09</span>
          <strong><span class="lang-en">Documentation</span><span class="lang-zh">文档</span></strong>
        </div>
        <div>
          <p class="vm-announcement-kicker">VeryMath Handbook</p>
          <h3 class="vm-announcement-title">
            <span class="lang-en">The bilingual handbook for VeryMath tool installation and usage is now online.</span>
            <span class="lang-zh">VeryMath 工具安装与使用方法 · 中英文手册正式上线。</span>
          </h3>
          <p class="vm-announcement-text">
            <span class="lang-en">Install Skills by talking to your coding agent, learn how standalone tools such as Textbook Copilot and Co-Mathematician work, and follow links to each repository’s detailed documentation.</span>
            <span class="lang-zh">通过 Coding Agent 安装 Skill、了解智慧教材与 Co-Mathematician 等独立程序，并跳转各仓库详细文档。</span>
          </p>
          <div class="vm-announcement-scope">
            <strong><span class="lang-en">What's inside</span><span class="lang-zh">包含内容</span></strong>
            <span>
              <span class="lang-en">VeryMath tool installation and usage, a general Skill-install template you can send to your agent, application overviews, and AI4Math repository navigation.</span>
              <span class="lang-zh">VeryMath 工具安装与使用方法、可发给 Agent 的 Skill 安装通用模板、应用程序简介，以及 AI4Math 系列仓库导航。</span>
            </span>
          </div>
        </div>
      </article>
      <div class="vm-announcement-links">
        <a href="/handbook/HANDBOOK.zh-CN.html"><span class="lang-en">Handbook (中文)</span><span class="lang-zh">使用手册（中文）</span></a>
        <a href="/handbook/HANDBOOK.html"><span class="lang-en">Handbook (English)</span><span class="lang-zh">Handbook (English)</span></a>
      </div>
    </div>
    <div class="vm-announcement">
      <article class="vm-announcement-main">
        <div class="vm-announcement-date">
          <span>2026.09</span>
          <strong><span class="lang-en">Skill Integration</span><span class="lang-zh">Skill 接入</span></strong>
        </div>
        <div>
          <p class="vm-announcement-kicker">EMNLP 2026 Findings · OptSkills × VeryMath</p>
          <h3 class="vm-announcement-title">
            <span class="lang-en">OptSkills is now part of AI4Math-Optimization, with 103 optimization problem archetypes.</span>
            <span class="lang-zh">OptSkills 现已加入 AI4Math-Optimization，内含 103 个优化问题原型。</span>
          </h3>
          <p class="vm-announcement-text">
            <span class="lang-en">Describe an optimization problem in natural language. The Agent matches relevant problem archetypes, extracts the decision variables, objective, and constraints, selects a solver available in the current environment, and checks the solve status, objective value, and key constraints after solving.</span>
            <span class="lang-zh">用自然语言描述优化问题，Agent 会匹配相关问题原型，提取决策变量、目标函数和约束条件，选择当前环境中可用的求解器，并在求解后检查求解状态、目标值和关键约束。</span>
          </p>
          <div class="vm-announcement-scope">
            <strong><span class="lang-en">Problem coverage</span><span class="lang-zh">覆盖方向</span></strong>
            <span>
              <span class="lang-en">Assignment, network flow, routing, production scheduling, bin packing, set cover, and graph optimization.</span>
              <span class="lang-zh">指派、网络流、路径规划、生产调度、装箱、集合覆盖与图优化。</span>
            </span>
          </div>
        </div>
      </article>
      <div class="vm-announcement-links">
        <a href="https://github.com/VeryMath/AI4Math-Optimization/tree/main/skills/optskills"><span class="lang-en">OptSkills</span><span class="lang-zh">OptSkills</span></a>
        <a href="https://arxiv.org/pdf/2605.29829"><span class="lang-en">Paper</span><span class="lang-zh">论文</span></a>
      </div>
    </div>
    <div class="vm-announcement">
      <article class="vm-announcement-main">
        <div class="vm-announcement-date">
          <span>2026.08</span>
          <strong><span class="lang-en">Skill Support</span><span class="lang-zh">技能支持</span></strong>
        </div>
        <div>
          <p class="vm-announcement-kicker">DeepSeek Harness × VeryMath</p>
          <h3 class="vm-announcement-title">
            <span class="lang-en">VeryMath mathematical research Skills can now be used directly in DeepSeek Harness.</span>
            <span class="lang-zh">VeryMath 数学科研 Skills 现已可在 DeepSeek Harness 中直接使用。</span>
          </h3>
          <p class="vm-announcement-text">
            <span class="lang-en">Once installed, the Agent automatically discovers the Skills and reads their SKILL.md files, references, scripts, and templates, then selects the matching mathematical research workflow for the task.</span>
            <span class="lang-zh">安装后，Agent 会自动发现这些 Skills，读取其中的 SKILL.md、参考资料、脚本和模板，并根据任务选择相应的数学科研流程。</span>
          </p>
          <div class="vm-announcement-scope">
            <strong><span class="lang-en">What the Skills can support</span><span class="lang-zh">可支持的工作</span></strong>
            <span>
              <span class="lang-en">Literature and background research, problem discovery, proof-blueprint design and review, mathematical verification and repair, nonlinear optimization, Lean formalization, and research-report preparation.</span>
              <span class="lang-zh">论文与背景检索、研究方向发现、证明蓝图设计与审查、数学验证与修复、非线性优化、Lean 形式化以及研究报告整理。</span>
            </span>
          </div>
        </div>
      </article>
      <div class="vm-announcement-links">
        <a href="https://github.com/VeryMath"><span class="lang-en">VeryMath on GitHub</span><span class="lang-zh">VeryMath GitHub</span></a>
        <a href="https://github.com/VeryMath/AI4Math-Auto-Research"><span class="lang-en">Auto-Research Skills</span><span class="lang-zh">自动科研 Skills</span></a>
        <a href="https://github.com/deepseek-ai/deepseek-harness">DeepSeek Harness</a>
      </div>
    </div>
    <div class="vm-announcement">
      <article class="vm-announcement-main">
        <div class="vm-announcement-date">
          <span>2026.08</span>
          <strong><span class="lang-en">Runtime Support</span><span class="lang-zh">运行支持</span></strong>
        </div>
        <div>
          <p class="vm-announcement-kicker">Danus × OpenCode × DeepSeek Harness</p>
          <h3 class="vm-announcement-title">
            <span class="lang-en">Danus now runs through OpenCode and DeepSeek Harness.</span>
            <span class="lang-zh">Danus 现已支持通过 OpenCode 和 DeepSeek Harness 运行。</span>
          </h3>
          <p class="vm-announcement-text">
            <span class="lang-en">The two VeryMath Skills install the matching Danus adaptation, prepare its environment, and remember the installation path. New projects and conversations can then find the same Danus deployment and continue its research workflow.</span>
            <span class="lang-zh">VeryMath 提供的两个 Skills 会安装对应的 Danus 适配、准备运行环境并记录安装路径。以后更换项目或新建对话时，Agent 仍能找到同一套 Danus 并继续研究流程。</span>
          </p>
          <div class="vm-announcement-scope">
            <strong><span class="lang-en">Research workflow</span><span class="lang-zh">研究流程</span></strong>
            <span>
              <span class="lang-en">Research planning, parallel workers, mathematical verification, fact-graph memory, scheduled progress checks, recovery, summaries, and LaTeX paper generation.</span>
              <span class="lang-zh">研究规划、并行 workers、数学验证、事实图记忆、定时进展检查、任务恢复、研究总结和 LaTeX 论文生成。</span>
            </span>
          </div>
        </div>
      </article>
      <div class="vm-announcement-links">
        <a href="https://github.com/VeryMath/AI4Math-Auto-Research/tree/main/skills/danus-helper"><span class="lang-en">Danus for OpenCode</span><span class="lang-zh">OpenCode 版 Danus</span></a>
        <a href="https://github.com/VeryMath/AI4Math-Auto-Research/tree/main/skills/danus-helper-dsh"><span class="lang-en">Danus for DeepSeek Harness</span><span class="lang-zh">DeepSeek Harness 版 Danus</span></a>
        <a href="https://github.com/VeryMath/AI4Math-Auto-Research/blob/main/docs/danus-helper-setup.md"><span class="lang-en">Installation Guide</span><span class="lang-zh">安装说明</span></a>
        <a href="https://github.com/VeryMath/AI4Math-Auto-Research/blob/main/docs/danus-closed-graph-example.md"><span class="lang-en">Research Example</span><span class="lang-zh">研究示例</span></a>
      </div>
    </div>
    <div class="vm-announcement">
      <article class="vm-announcement-main">
        <div class="vm-announcement-date">
          <span>2026.08</span>
          <strong><span class="lang-en">Platform Adaptation</span><span class="lang-zh">平台适配</span></strong>
        </div>
        <div>
          <p class="vm-announcement-kicker">Rethlas &amp; Archon × OpenCode</p>
          <h3 class="vm-announcement-title">
            <span class="lang-en">Rethlas and Archon are now available through OpenCode.</span>
            <span class="lang-zh">Rethlas 与 Archon 现已支持在 OpenCode 中使用。</span>
          </h3>
          <p class="vm-announcement-text">
            <span class="lang-en">VeryMath provides OpenCode Skills for installing and configuring both projects. The Skills reuse the provider and model configured in OpenCode, remember each installation path, and make the same setup available to new projects and conversations.</span>
            <span class="lang-zh">VeryMath 为两个项目提供了 OpenCode Skills，负责安装、适配和环境配置。Skills 会沿用 OpenCode 中已有的 provider 与 model，记录项目安装路径，并让新项目和新对话继续使用同一套配置。</span>
          </p>
          <div class="vm-announcement-scope">
            <strong><span class="lang-en">Research scope</span><span class="lang-zh">适用任务</span></strong>
            <span>
              <span class="lang-en">Natural-language proof generation and review with Rethlas; Lean 4 project planning, formalization, and code review with Archon.</span>
              <span class="lang-zh">使用 Rethlas 生成和审查自然语言数学证明；使用 Archon 规划 Lean 4 形式化项目、编写证明并审查代码。</span>
            </span>
          </div>
        </div>
      </article>
      <div class="vm-announcement-links">
        <a href="https://github.com/VeryMath/AI4Math-Auto-Research/tree/main/skills/rethlas-helper">rethlas-helper</a>
        <a href="https://github.com/VeryMath/AI4Math-Auto-Research/blob/main/docs/rethlas-helper-setup.md"><span class="lang-en">Rethlas Guide</span><span class="lang-zh">Rethlas 安装说明</span></a>
        <a href="https://github.com/VeryMath/AI4Math-Auto-Research/tree/main/skills/archon-helper">archon-helper</a>
        <a href="https://github.com/VeryMath/AI4Math-Auto-Research/blob/main/docs/archon-helper-setup.md"><span class="lang-en">Archon Guide</span><span class="lang-zh">Archon 安装说明</span></a>
      </div>
    </div>
    <div class="vm-announcement">
      <article class="vm-announcement-main">
        <div class="vm-announcement-date">
          <span>2026.07</span>
          <strong><span class="lang-en">Course Release</span><span class="lang-zh">课程成果</span></strong>
        </div>
        <div>
          <p class="vm-announcement-kicker">AI-Enabled Research Practice (Mathematics) · Summer 2026</p>
          <h3 class="vm-announcement-title">
            <span class="lang-en">Seven student research contributions are now part of VeryMath.</span>
            <span class="lang-zh">暑期课程的 7 项科研成果已纳入 VeryMath。</span>
          </h3>
          <p class="vm-announcement-text">
            <span class="lang-en">Students contributed tools and reference materials for mathematical terminology, paper reading, research communication, and open-problem workflows. Each contribution is maintained in the existing repository that best matches its function.</span>
            <span class="lang-zh">同学们围绕数学术语、论文阅读、科研表达与开放问题研究贡献了工具和参考资料，现已按功能归入最合适的 VeryMath 现有仓库。</span>
          </p>
          <div class="vm-announcement-scope">
            <strong><span class="lang-en">Course contributions</span><span class="lang-zh">课程成果</span></strong>
            <div class="vm-update-repositories">
              <div class="vm-update-repository">
                <h4><a href="https://github.com/VeryMath/AI4Math-MathTool">AI4Math-MathTool</a></h4>
                <ul>
                  <li>
                    <a href="https://github.com/VeryMath/AI4Math-MathTool/tree/main/skills/math-glossary">math-glossary</a>
                    <span class="vm-update-contributor">Yunfeng Lu</span>
                  </li>
                </ul>
              </div>
              <div class="vm-update-repository">
                <h4><a href="https://github.com/VeryMath/AI4Math-Paper-Reading">AI4Math-Paper-Reading</a></h4>
                <ul>
                  <li>
                    <a href="https://github.com/VeryMath/AI4Math-Paper-Reading/tree/main/skills/after-ocr">after-ocr</a>
                    <span class="vm-update-contributor">Dong Yuan</span>
                  </li>
                  <li>
                    <a href="https://github.com/VeryMath/AI4Math-Paper-Reading/tree/main/skills/graph-theory-paper-reading">graph-theory-paper-reading</a>
                    <span class="vm-update-contributor">Zhuojie Tu</span>
                  </li>
                </ul>
              </div>
              <div class="vm-update-repository">
                <h4><a href="https://github.com/VeryMath/AI4Math-Writing">AI4Math-Writing</a></h4>
                <ul>
                  <li>
                    <a href="https://github.com/VeryMath/AI4Math-Writing/tree/main/skills/math-beamer">math-beamer</a>
                    <span class="vm-update-contributor">Conan Xu</span>
                  </li>
                </ul>
              </div>
              <div class="vm-update-repository">
                <h4><a href="https://github.com/VeryMath/AI4Math-Auto-Research">AI4Math-Auto-Research</a></h4>
                <ul>
                  <li>
                    <a href="https://github.com/VeryMath/AI4Math-Auto-Research/tree/main/skills/graph-theory-researcher">graph-theory-researcher</a>
                    <span class="vm-update-contributor">Xiaowen Zhang</span>
                  </li>
                  <li>
                    <a href="https://github.com/VeryMath/AI4Math-Auto-Research/blob/main/skills/discover-math-problems/references/extremal-graph-variants.md"><span class="lang-en">Extremal graph problem variants</span><span class="lang-zh">极值图论问题变体清单</span></a>
                    <span class="vm-update-contributor">Miao Dong</span>
                  </li>
                  <li>
                    <a href="https://github.com/VeryMath/AI4Math-Auto-Research/tree/main/skills/open-problem-research-pipeline">open-problem-research-pipeline</a>
                    <span class="vm-update-contributor">Quan Sun</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </article>
    </div>
    <div class="vm-announcement">
      <article class="vm-announcement-main">
        <div class="vm-announcement-date">
          <span>2026.07</span>
          <strong><span class="lang-en">Integration</span><span class="lang-zh">接入</span></strong>
        </div>
        <div>
          <p class="vm-announcement-kicker">Inno Agent × VeryMath</p>
          <h3 class="vm-announcement-title">
            <span class="lang-en">VeryMath lightweight agents are now available through Inno Agent.</span>
            <span class="lang-zh">VeryMath 轻量智能体已接入 Inno Agent。</span>
          </h3>
          <p class="vm-announcement-text">
            <span class="lang-en">Seven VeryMath AI4Math agents have completed first-stage integration with Inno Agent, covering online service access, local installation packages, and the default project resource hub.</span>
            <span class="lang-zh">VeryMath 的 7 个 AI4Math 轻量智能体已完成与 Inno Agent 的首阶段接入，覆盖线上服务、本地安装包与默认项目资源库。</span>
          </p>
          <div class="vm-announcement-scope">
            <strong><span class="lang-en">Integration scope</span><span class="lang-zh">接入范围</span></strong>
            <span>
              <span class="lang-en">Lean formalization, mathematical optimization, paper writing, paper reading, automated research, computational mathematics, and evolving-agent workflows.</span>
              <span class="lang-zh">Lean 形式化、数学优化、论文写作、论文阅读、自动科研、计算数学与进化 Agent 工作流。</span>
            </span>
          </div>
        </div>
      </article>
      <div class="vm-announcement-links">
        <a href="https://www.innoagent.tech"><span class="lang-en">Online Service</span><span class="lang-zh">线上服务</span></a>
        <a href="https://github.com/hhyqhh/inno-agent"><span class="lang-en">Project Repository</span><span class="lang-zh">项目地址</span></a>
        <a href="https://github.com/Chloris-Blaxk/inno-agent-hub"><span class="lang-en">Resource Hub</span><span class="lang-zh">资源地址</span></a>
      </div>
    </div>
  </section>

  <section class="vm-section">
    <h2><span class="lang-en">What VeryMath Builds</span><span class="lang-zh">VeryMath 在构建什么</span></h2>
    <p class="vm-lead">
      <span class="lang-en">VeryMath focuses on practical infrastructure for mathematicians and research groups: not only chat-style assistance, but repository-backed processes where questions, assumptions, computations, failed attempts, reviews, and final writing can all be preserved as durable artifacts.</span>
      <span class="lang-zh">VeryMath 关注数学家和研究团队真正可使用的基础设施：不只是聊天式辅助，而是用仓库承载研究过程，让问题、假设、计算、失败尝试、评审意见和最终写作都成为可追踪的持久成果。</span>
    </p>
    <div class="vm-grid">
      <div class="vm-card">
        <h3><span class="lang-en">Paper Reading</span><span class="lang-zh">论文阅读</span></h3>
        <p><span class="lang-en">Extract definitions, assumptions, proof structure, citation trails, and open problems from research papers.</span><span class="lang-zh">从数学论文中抽取定义、假设、证明结构、引用脉络和开放问题。</span></p>
      </div>
      <div class="vm-card">
        <h3><span class="lang-en">Computational Math</span><span class="lang-zh">计算数学</span></h3>
        <p><span class="lang-en">Turn numerical experiments, optimization routines, and symbolic checks into reproducible project files.</span><span class="lang-zh">将数值实验、优化流程和符号检验整理为可复现的项目文件。</span></p>
      </div>
      <div class="vm-card">
        <h3><span class="lang-en">Lean Formalization</span><span class="lang-zh">Lean 形式化</span></h3>
        <p><span class="lang-en">Connect informal arguments with formal proof workflows, theorem statements, and verification-oriented review.</span><span class="lang-zh">连接非形式化论证、定理陈述、形式化证明流程和面向验证的审查。</span></p>
      </div>
      <div class="vm-card">
        <h3><span class="lang-en">Evolving Research</span><span class="lang-zh">演化式研究</span></h3>
        <p><span class="lang-en">Support long-running research projects through workstreams, reviewer loops, skill libraries, and final-paper gates.</span><span class="lang-zh">通过工作流、评审循环、技能库和最终论文门控支持长期研究项目。</span></p>
      </div>
    </div>
  </section>

  <section class="vm-section">
    <h2><span class="lang-en">Repository Directory</span><span class="lang-zh">仓库导览</span></h2>
    <p class="vm-lead">
      <span class="lang-en">Explore VeryMath's public repositories by research task, from paper reading and computation to formalization, automated research, writing, and long-running project workspaces.</span>
      <span class="lang-zh">按研究任务浏览 VeryMath 的公开仓库：从论文阅读、数学计算到形式化验证、自动化研究、论文写作和长期项目工作区。</span>
    </p>
    <div class="vm-repo-list">
      <div class="vm-card vm-project vm-project-wide">
        <div class="vm-repo-head">
          <h3 class="vm-repo-title"><a href="https://github.com/VeryMath/AI4Math-MathTool">AI4Math-MathTool</a></h3>
          <a class="vm-button" href="https://github.com/VeryMath/AI4Math-MathTool"><span class="lang-en">Open Repo</span><span class="lang-zh">打开仓库</span></a>
        </div>
        <p>
          <span class="lang-en">Standalone mathematical tools with stable data contracts, executable helpers, and independently testable runtime behavior.</span>
          <span class="lang-zh">面向独立数学工具的仓库，强调稳定的数据契约、可执行辅助程序和可单独测试的运行行为。</span>
        </p>
        <div class="vm-meta">
          <span class="vm-pill"><span class="lang-en">Math Tools</span><span class="lang-zh">数学工具</span></span>
          <span class="vm-pill"><span class="lang-en">1 skill</span><span class="lang-zh">1 个技能</span></span>
          <span class="vm-pill">MIT License</span>
        </div>
        <p>
          <span class="lang-en">Best for: building and maintaining bilingual mathematical glossaries with review, backup, import, and export workflows.</span>
          <span class="lang-zh">适合：通过审校、备份、导入和导出流程构建并维护双语数学术语表。</span>
        </p>
      </div>

      <div class="vm-card vm-project">
        <div class="vm-repo-head">
          <h3 class="vm-repo-title"><a href="https://github.com/VeryMath/AI4Math-Paper-Reading">AI4Math-Paper-Reading</a></h3>
          <a class="vm-button" href="https://github.com/VeryMath/AI4Math-Paper-Reading"><span class="lang-en">Open Repo</span><span class="lang-zh">打开仓库</span></a>
        </div>
        <p>
          <span class="lang-en">Structured workflows for reading mathematical papers, extracting proof dependencies, and turning papers into reusable AI4Math skills.</span>
          <span class="lang-zh">用于阅读数学论文、抽取证明依赖，并将论文内容转化为可复用 AI4Math 技能的结构化流程。</span>
        </p>
        <div class="vm-meta">
          <span class="vm-pill"><span class="lang-en">Paper Reading</span><span class="lang-zh">论文阅读</span></span>
          <span class="vm-pill"><span class="lang-en">4 skills</span><span class="lang-zh">4 个技能</span></span>
          <span class="vm-pill">MIT License</span>
        </div>
        <p>
          <span class="lang-en">Best for: theorem dependency analysis, source-grounded reading notes, and paper-to-skill extraction.</span>
          <span class="lang-zh">适合：定理依赖分析、基于原文证据的阅读笔记，以及从论文抽取技能。</span>
        </p>
      </div>

      <div class="vm-card vm-project">
        <div class="vm-repo-head">
          <h3 class="vm-repo-title"><a href="https://github.com/VeryMath/AI4Math-Optimization">AI4Math-Optimization</a></h3>
          <a class="vm-button" href="https://github.com/VeryMath/AI4Math-Optimization"><span class="lang-en">Open Repo</span><span class="lang-zh">打开仓库</span></a>
        </div>
        <p>
          <span class="lang-en">Skill packages for optimization problem archetype matching, mathematical modeling, solver setup, LP/MIP/SOCP workflows, and manifold-constrained optimization.</span>
          <span class="lang-zh">面向优化问题原型匹配、数学建模、求解器配置、LP/MIP/SOCP 工作流和流形约束优化的技能包。</span>
        </p>
        <div class="vm-meta">
          <span class="vm-pill"><span class="lang-en">Optimization</span><span class="lang-zh">优化</span></span>
          <span class="vm-pill"><span class="lang-en">6 skills</span><span class="lang-zh">6 个技能</span></span>
          <span class="vm-pill">MIT License</span>
        </div>
        <p>
          <span class="lang-en">Best for: matching problem archetypes, modeling mathematical programs, selecting solvers, adapting examples, and checking optimization results.</span>
          <span class="lang-zh">适合：匹配问题原型、建立数学规划模型、选择求解器、改写示例，以及检查优化结果。</span>
        </p>
      </div>

      <div class="vm-card vm-project">
        <div class="vm-repo-head">
          <h3 class="vm-repo-title"><a href="https://github.com/VeryMath/AI4Math-Computational-Mathematics">AI4Math-Computational-Mathematics</a></h3>
          <a class="vm-button" href="https://github.com/VeryMath/AI4Math-Computational-Mathematics"><span class="lang-en">Open Repo</span><span class="lang-zh">打开仓库</span></a>
        </div>
        <p>
          <span class="lang-en">Computational workflows for numerical evidence, symbolic structure, and mathematical invariant computation.</span>
          <span class="lang-zh">面向数值证据、符号结构和数学不变量计算的计算工作流。</span>
        </p>
        <div class="vm-meta">
          <span class="vm-pill"><span class="lang-en">Computational Math</span><span class="lang-zh">计算数学</span></span>
          <span class="vm-pill"><span class="lang-en">3 skills</span><span class="lang-zh">3 个技能</span></span>
          <span class="vm-pill">MIT License</span>
        </div>
        <p>
          <span class="lang-en">Best for: turning mathematical objects, equations, data, or paper excerpts into reproducible computational evidence.</span>
          <span class="lang-zh">适合：将数学对象、方程、数据或论文片段转化为可复现的计算证据。</span>
        </p>
      </div>

      <div class="vm-card vm-project">
        <div class="vm-repo-head">
          <h3 class="vm-repo-title"><a href="https://github.com/VeryMath/AI4Math-Lean-Agents">AI4Math-Lean-Agents</a></h3>
          <a class="vm-button" href="https://github.com/VeryMath/AI4Math-Lean-Agents"><span class="lang-en">Open Repo</span><span class="lang-zh">打开仓库</span></a>
        </div>
        <p>
          <span class="lang-en">Lean 4 setup, formalization, proof repair, patch review, and optional Lean-specialist backend workflows for coding agents.</span>
          <span class="lang-zh">面向编码代理的 Lean 4 环境配置、形式化、证明修复、补丁审查和可选 Lean 专家后端流程。</span>
        </p>
        <div class="vm-meta">
          <span class="vm-pill">Lean 4</span>
          <span class="vm-pill"><span class="lang-en">2 skills</span><span class="lang-zh">2 个技能</span></span>
          <span class="vm-pill">MIT License</span>
        </div>
        <p>
          <span class="lang-en">Best for: inspecting Lean projects, preparing mathlib workspaces, repairing proofs, and validating final patches with evidence.</span>
          <span class="lang-zh">适合：检查 Lean 项目、准备 mathlib 工作区、修复证明，并用证据验证最终补丁。</span>
        </p>
      </div>

      <div class="vm-card vm-project">
        <div class="vm-repo-head">
          <h3 class="vm-repo-title"><a href="https://github.com/VeryMath/AI4Math-Evolving">AI4Math-Evolving</a></h3>
          <a class="vm-button" href="https://github.com/VeryMath/AI4Math-Evolving"><span class="lang-en">Open Repo</span><span class="lang-zh">打开仓库</span></a>
        </div>
        <p>
          <span class="lang-en">Agent-led workflows for iterative mathematical experiments, OpenEvolve runs, evaluation loops, and skill refinement.</span>
          <span class="lang-zh">由智能体驱动的迭代数学实验、OpenEvolve 运行、评估循环和技能改进流程。</span>
        </p>
        <div class="vm-meta">
          <span class="vm-pill"><span class="lang-en">Evolving Research</span><span class="lang-zh">演化研究</span></span>
          <span class="vm-pill"><span class="lang-en">1 skill</span><span class="lang-zh">1 个技能</span></span>
          <span class="vm-pill">MIT License</span>
        </div>
        <p>
          <span class="lang-en">Best for: bounded experiment sessions, metric review, short probes, and next-step iteration.</span>
          <span class="lang-zh">适合：有边界的实验会话、指标审查、短探测和下一步迭代。</span>
        </p>
      </div>

      <div class="vm-card vm-project">
        <div class="vm-repo-head">
          <h3 class="vm-repo-title"><a href="https://github.com/VeryMath/AI4Math-Auto-Research">AI4Math-Auto-Research</a></h3>
          <a class="vm-button" href="https://github.com/VeryMath/AI4Math-Auto-Research"><span class="lang-en">Open Repo</span><span class="lang-zh">打开仓库</span></a>
        </div>
        <p>
          <span class="lang-en">Agentic workflows for mathematical problem discovery, research-loop orchestration, and proof-blueprint review.</span>
          <span class="lang-zh">面向数学问题发现、研究循环编排和证明蓝图审查的智能体工作流。</span>
        </p>
        <div class="vm-meta">
          <span class="vm-pill"><span class="lang-en">Auto Research</span><span class="lang-zh">自动研究</span></span>
          <span class="vm-pill"><span class="lang-en">9 skills</span><span class="lang-zh">9 个技能</span></span>
          <span class="vm-pill">MIT License</span>
        </div>
        <p>
          <span class="lang-en">Best for: turning broad mathematical intent into structured problems, bounded research runs, and reviewed proof plans.</span>
          <span class="lang-zh">适合：将宽泛的数学意图转化为结构化问题、有边界的研究运行和经过审查的证明计划。</span>
        </p>
      </div>

      <div class="vm-card vm-project">
        <div class="vm-repo-head">
          <h3 class="vm-repo-title"><a href="https://github.com/VeryMath/AI4Math-Writing">AI4Math-Writing</a></h3>
          <a class="vm-button" href="https://github.com/VeryMath/AI4Math-Writing"><span class="lang-en">Open Repo</span><span class="lang-zh">打开仓库</span></a>
        </div>
        <p>
          <span class="lang-en">Source-grounded workflows for mathematical paper drafting, proof-obligation review, and submission-ready LaTeX checks.</span>
          <span class="lang-zh">基于来源证据的数学论文写作、证明义务审查和投稿级 LaTeX 检查流程。</span>
        </p>
        <div class="vm-meta">
          <span class="vm-pill"><span class="lang-en">Writing</span><span class="lang-zh">写作</span></span>
          <span class="vm-pill"><span class="lang-en">2 skills</span><span class="lang-zh">2 个技能</span></span>
          <span class="vm-pill">MIT License</span>
        </div>
        <p>
          <span class="lang-en">Best for: converting verified materials into paper text and review artifacts without losing source evidence.</span>
          <span class="lang-zh">适合：在不丢失来源证据的前提下，将已验证材料转化为论文文本和审查材料。</span>
        </p>
      </div>

      <div class="vm-card vm-project">
        <div class="vm-repo-head">
          <h3 class="vm-repo-title"><a href="https://github.com/VeryMath/AI4Math-Sagemath-skill">AI4Math-Sagemath-skill</a></h3>
          <a class="vm-button" href="https://github.com/VeryMath/AI4Math-Sagemath-skill"><span class="lang-en">Open Repo</span><span class="lang-zh">打开仓库</span></a>
        </div>
        <p>
          <span class="lang-en">A SageMath skill that helps agents search SageMath documentation, write runnable SageMath Python code, execute checks, and report verified mathematical conclusions.</span>
          <span class="lang-zh">帮助智能体检索 SageMath 文档、编写可运行 SageMath Python 代码、执行检查并汇报已验证数学结论的技能。</span>
        </p>
        <div class="vm-meta">
          <span class="vm-pill">SageMath</span>
          <span class="vm-pill"><span class="lang-en">Computation</span><span class="lang-zh">计算</span></span>
          <span class="vm-pill">GPL</span>
        </div>
        <p>
          <span class="lang-en">Best for: algebra, number theory, combinatorics, symbolic computation, and SageMath-backed verification.</span>
          <span class="lang-zh">适合：代数、数论、组合数学、符号计算，以及基于 SageMath 的验证。</span>
        </p>
      </div>

      <div class="vm-card vm-project vm-project-wide">
        <div class="vm-repo-head">
          <h3 class="vm-repo-title"><a href="https://github.com/VeryMath/co-mathematician">co-mathematician</a></h3>
          <a class="vm-button" href="https://github.com/VeryMath/co-mathematician"><span class="lang-en">Open Repo</span><span class="lang-zh">打开仓库</span></a>
        </div>
        <p>
          <span class="lang-en">A repository-backed mathematical research workspace for coding agents, designed to make goals, messages, workstreams, reports, reviews, and final papers durable.</span>
          <span class="lang-zh">一个由仓库承载的数学研究工作区，面向编码代理，让目标、消息、工作流、报告、审查和最终论文都可以持久保存。</span>
        </p>
        <div class="vm-meta">
          <span class="vm-pill"><span class="lang-en">Research Workspace</span><span class="lang-zh">研究工作区</span></span>
          <span class="vm-pill">Python</span>
          <span class="vm-pill">MIT License</span>
        </div>
        <p>
          <span class="lang-en">Best for: starting a long-running AI-assisted math project and coordinating the other AI4Math skill repositories inside a reviewed workflow.</span>
          <span class="lang-zh">适合：启动长期 AI 辅助数学研究项目，并在经过审查的流程中协调其他 AI4Math 技能仓库。</span>
        </p>
      </div>
    </div>
  </section>

  <section class="vm-section">
    <h2><span class="lang-en">Choose a Starting Point</span><span class="lang-zh">选择入口</span></h2>
    <div class="vm-route-grid">
      <div class="vm-card vm-route">
        <h3><span class="lang-en">Read, Compute, Formalize</span><span class="lang-zh">阅读、计算、形式化</span></h3>
        <p><span class="lang-en">Start with the AI4Math skill repository closest to the immediate task: paper reading, optimization, computational mathematics, Lean, SageMath, or paper writing.</span><span class="lang-zh">从最接近当前任务的 AI4Math 技能仓库开始：论文阅读、优化、计算数学、Lean、SageMath 或论文写作。</span></p>
      </div>
      <div class="vm-card vm-route">
        <h3><span class="lang-en">Run a Research Project</span><span class="lang-zh">运行研究项目</span></h3>
        <p><span class="lang-en">Use <a href="https://github.com/VeryMath/co-mathematician">co-mathematician</a> when the work needs tracked goals, multiple workstreams, reviewer gates, and a final working paper.</span><span class="lang-zh">当研究需要可追踪目标、多条工作流、评审门控和最终工作论文时，使用 <a href="https://github.com/VeryMath/co-mathematician">co-mathematician</a>。</span></p>
      </div>
      <div class="vm-card vm-route">
        <h3><span class="lang-en">Browse Everything</span><span class="lang-zh">浏览全部仓库</span></h3>
        <p><span class="lang-en">Use the <a href="https://github.com/orgs/VeryMath/repositories">VeryMath repository list</a> to see the full set of public repositories and future additions.</span><span class="lang-zh">访问 <a href="https://github.com/orgs/VeryMath/repositories">VeryMath 仓库列表</a> 查看全部公开仓库和未来新增项目。</span></p>
      </div>
    </div>
  </section>

  <section class="vm-section">
    <h2><span class="lang-en">Research Workflow</span><span class="lang-zh">研究流程</span></h2>
    <p class="vm-lead">
      <span class="lang-en">The current VeryMath stack is designed around a human mathematician working with repository-aware agents. The repository keeps the process inspectable and lets research output grow from reviewed intermediate artifacts rather than transient conversation.</span>
      <span class="lang-zh">当前 VeryMath 技术栈围绕“人类数学家 + 仓库感知智能体”设计。仓库让过程可检查，也让研究成果从经过审查的中间材料中逐步生成，而不是停留在一次性对话里。</span>
    </p>
    <div class="vm-timeline">
      <div class="vm-step">
        <strong><span class="lang-en">1. Frame</span><span class="lang-zh">1. 定义问题</span></strong>
        <span><span class="lang-en">Record the research question, notation, constraints, language policy, and approved goals.</span><span class="lang-zh">记录研究问题、记号、约束、语言策略和已批准目标。</span></span>
      </div>
      <div class="vm-step">
        <strong><span class="lang-en">2. Work</span><span class="lang-zh">2. 推进工作</span></strong>
        <span><span class="lang-en">Create proof, computation, literature, and review workstreams with durable reports.</span><span class="lang-zh">创建证明、计算、文献和审查工作流，并生成可持久保存的报告。</span></span>
      </div>
      <div class="vm-step">
        <strong><span class="lang-en">3. Verify</span><span class="lang-zh">3. 验证产出</span></strong>
        <span><span class="lang-en">Use reviewer loops and completion gates before rendering a final working paper.</span><span class="lang-zh">在生成最终工作论文前，使用评审循环和完成门控进行验证。</span></span>
      </div>
    </div>
  </section>

  <section class="vm-section">
    <h2><span class="lang-en">Join the Ecosystem</span><span class="lang-zh">加入生态</span></h2>
    <p class="vm-lead">
      <span class="lang-en">VeryMath welcomes collaborators interested in AI for mathematics, formal methods, optimization, computational research, academic workflows, and open-source research tools.</span>
      <span class="lang-zh">VeryMath 欢迎关注数学 AI、形式化方法、优化、计算研究、学术工作流和开源研究工具的合作者参与。</span>
    </p>
    <div class="vm-actions">
      <a class="vm-button vm-button-primary" href="https://github.com/orgs/VeryMath/repositories"><span class="lang-en">View Repositories</span><span class="lang-zh">查看仓库</span></a>
      <a class="vm-button" href="https://github.com/VeryMath/co-mathematician/issues"><span class="lang-en">Open Issues</span><span class="lang-zh">查看议题</span></a>
    </div>
  </section>

  <section class="vm-section" aria-labelledby="vm-contributors-title">
    <h2 id="vm-contributors-title"><span class="lang-en">Contributors</span><span class="lang-zh">贡献者</span></h2>
    <p class="vm-lead">
      <span class="lang-en">We thank everyone who contributes tools, workflows, research infrastructure, teamwork, and guidance to VeryMath.</span>
      <span class="lang-zh">感谢所有为 VeryMath 的工具、工作流、科研基础设施、团队协作与指导支持作出贡献的参与者。</span>
    </p>
    <div class="vm-contributor-grid">
      {% for contributor in site.data.contributors %}
        {% if contributor.github %}
          <a class="vm-contributor-card" href="https://github.com/{{ contributor.github | escape }}">
            <span class="vm-contributor-avatar" aria-hidden="true">
              <span class="vm-contributor-initial">
                <span class="lang-en">{{ contributor.initial_en | escape }}</span>
                <span class="lang-zh">{{ contributor.initial_zh | escape }}</span>
              </span>
              <img class="vm-contributor-image" src="https://github.com/{{ contributor.github | escape }}.png?size=160" alt="" width="64" height="64" loading="lazy" decoding="async" onload="this.classList.add('vm-contributor-image-loaded')" onerror="this.hidden = true">
            </span>
            <span class="vm-contributor-name">
              <span class="lang-en">{{ contributor.name_en | escape }}</span>
              <span class="lang-zh">{{ contributor.name_zh | escape }}</span>
            </span>
            <span class="vm-contributor-handle">@{{ contributor.github | escape }}</span>
          </a>
        {% else %}
          <div class="vm-contributor-card vm-contributor-card-static">
            <span class="vm-contributor-avatar" aria-hidden="true">
              <span class="vm-contributor-initial">
                <span class="lang-en">{{ contributor.initial_en | escape }}</span>
                <span class="lang-zh">{{ contributor.initial_zh | escape }}</span>
              </span>
            </span>
            <span class="vm-contributor-name">
              <span class="lang-en">{{ contributor.name_en | escape }}</span>
              <span class="lang-zh">{{ contributor.name_zh | escape }}</span>
            </span>
          </div>
        {% endif %}
      {% endfor %}
    </div>
  </section>
</div>

<script>
  (function () {
    var root = document.documentElement;
    var buttons = document.querySelectorAll("[data-set-lang]");
    var title = document.getElementById("project_title");
    var tagline = document.getElementById("project_tagline");
    var starControl = document.querySelector(".vm-star-control");
    var starCount = document.getElementById("vm-star-count");
    var saved = localStorage.getItem("vm-lang");
    var initial = saved || ((navigator.language || "").toLowerCase().indexOf("zh") === 0 ? "zh" : "en");

    function setLanguage(lang) {
      var isZh = lang === "zh";
      root.setAttribute("data-vm-lang", isZh ? "zh" : "en");
      root.setAttribute("lang", isZh ? "zh-CN" : "en");
      localStorage.setItem("vm-lang", isZh ? "zh" : "en");

      if (title) {
        title.textContent = "VeryMath";
      }
      if (tagline) {
        tagline.textContent = isZh
          ? "面向数学研究的 AI 开源生态"
          : "AI for mathematical research. Reusable, verifiable, and collaborative workflows for open mathematics.";
      }

      if (starControl) {
        starControl.setAttribute("aria-label", isZh ? "在 GitHub 上 Star VeryMath" : "Star VeryMath on GitHub");
      }

      buttons.forEach(function (button) {
        var active = button.getAttribute("data-set-lang") === (isZh ? "zh" : "en");
        button.setAttribute("aria-pressed", active ? "true" : "false");
      });
    }

    buttons.forEach(function (button) {
      button.addEventListener("click", function () {
        setLanguage(button.getAttribute("data-set-lang"));
      });
    });

    if (window.fetch && starCount) {
      fetch("https://img.shields.io/github/stars/VeryMath/verymath.github.io.json", {
        headers: { "Accept": "application/json" }
      })
        .then(function (response) {
          if (!response.ok) {
            throw new Error("Shields star count unavailable");
          }
          return response.json();
        })
        .then(function (badge) {
          var rawCount = badge.value || badge.message;
          var count = Number(String(rawCount).replace(/,/g, ""));
          if (Number.isFinite(count) && count >= 0) {
            starCount.textContent = count.toLocaleString("en-US");
            starCount.setAttribute("aria-label", count + (count === 1 ? " star" : " stars"));
          }
        })
        .catch(function () {
          starCount.setAttribute("aria-label", "Star count unavailable");
        });
    }

    setLanguage(initial);
  })();
</script>
