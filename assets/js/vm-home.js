/*
 * VeryMath homepage behaviour: language, motion preference, shared animation
 * loop, navigation, institution marquee, section reveal, workflow progress,
 * project media tilt and the GitHub star count.
 * Tunable values live in assets/js/vm-config.js.
 */
(function () {
  "use strict";

  const config = window.VM_CONFIG;
  const root = document.documentElement;
  const VM = (window.VM = window.VM || {});

  /* ---------------------------------------------------------------------- */
  /* Language (html[data-vm-lang], [data-set-lang], localStorage vm-lang)    */
  /* ---------------------------------------------------------------------- */

  const langButtons = document.querySelectorAll("[data-set-lang]");
  const savedLang = localStorage.getItem(config.storageKeys.lang);
  const initialLang =
    savedLang || ((navigator.language || "").toLowerCase().indexOf("zh") === 0 ? "zh" : "en");

  VM.lang = () => (root.getAttribute("data-vm-lang") === "zh" ? "zh" : "en");
  VM.t = (en, zh) => (VM.lang() === "zh" ? zh : en);

  function refreshLocalizedLabels() {
    document.querySelectorAll("[data-label-en]").forEach((node) => {
      node.setAttribute("aria-label", VM.t(node.dataset.labelEn, node.dataset.labelZh));
    });
  }

  function setLanguage(lang) {
    const isZh = lang === "zh";
    root.setAttribute("data-vm-lang", isZh ? "zh" : "en");
    root.setAttribute("lang", isZh ? "zh-CN" : "en");
    localStorage.setItem(config.storageKeys.lang, isZh ? "zh" : "en");
    langButtons.forEach((button) => {
      const active = button.getAttribute("data-set-lang") === (isZh ? "zh" : "en");
      button.setAttribute("aria-pressed", active ? "true" : "false");
    });
    refreshLocalizedLabels();
    document.dispatchEvent(new CustomEvent("vm:langchange", { detail: { lang: VM.lang() } }));
  }

  langButtons.forEach((button) => {
    button.addEventListener("click", () => setLanguage(button.getAttribute("data-set-lang")));
  });

  /* ---------------------------------------------------------------------- */
  /* Motion preference (html[data-vm-motion], localStorage vm-motion)        */
  /* ---------------------------------------------------------------------- */

  const reduceQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  const motionKey = config.storageKeys.motion;

  function resolveMotion() {
    const stored = localStorage.getItem(motionKey);
    if (stored === "off") return false;
    if (stored === "on") return true;
    return !reduceQuery.matches;
  }

  function applyMotion() {
    const enabled = resolveMotion();
    root.setAttribute("data-vm-motion", enabled ? "on" : "off");
    document.querySelectorAll("[data-vm-motion-toggle]").forEach((button) => {
      button.querySelector(".vm-motion-label").textContent = enabled
        ? VM.t("Pause motion", "暂停动效")
        : VM.t("Play motion", "开启动效");
    });
    document.dispatchEvent(new CustomEvent("vm:motionchange", { detail: { enabled } }));
  }

  VM.motion = {
    enabled: () => root.getAttribute("data-vm-motion") === "on",
  };

  document.querySelectorAll("[data-vm-motion-toggle]").forEach((button) => {
    button.addEventListener("click", () => {
      localStorage.setItem(motionKey, VM.motion.enabled() ? "off" : "on");
      applyMotion();
    });
  });

  reduceQuery.addEventListener("change", () => {
    // A system-level change wins over an earlier "on" choice made on this site.
    if (reduceQuery.matches && localStorage.getItem(motionKey) === "on") {
      localStorage.removeItem(motionKey);
    }
    applyMotion();
  });

  /* ---------------------------------------------------------------------- */
  /* Shared animation loop: one requestAnimationFrame for every animation.   */
  /* Stops when nothing is subscribed or the page is hidden; dt is clamped   */
  /* and reset on resume so animations never jump.                           */
  /* ---------------------------------------------------------------------- */

  VM.ticker = (function () {
    const callbacks = new Set();
    let frame = 0;
    let last = 0;

    function step(now) {
      frame = 0;
      const dt = last ? Math.min(now - last, 50) : 1000 / 60;
      last = now;
      callbacks.forEach((callback) => callback(dt, now));
      if (callbacks.size && !document.hidden) {
        frame = requestAnimationFrame(step);
      } else {
        last = 0;
      }
    }

    function start() {
      if (!frame && callbacks.size && !document.hidden) {
        last = 0;
        frame = requestAnimationFrame(step);
      }
    }

    function stop() {
      if (frame) cancelAnimationFrame(frame);
      frame = 0;
      last = 0;
    }

    document.addEventListener("visibilitychange", () => (document.hidden ? stop() : start()));

    return {
      add(callback) {
        callbacks.add(callback);
        start();
        return () => {
          callbacks.delete(callback);
          if (!callbacks.size) stop();
        };
      },
      isRunning: () => Boolean(frame),
      size: () => callbacks.size,
    };
  })();

  /* ---------------------------------------------------------------------- */
  /* Navigation: mobile menu with keyboard support, current-section marker   */
  /* ---------------------------------------------------------------------- */

  function initNavigation() {
    const menuButton = document.querySelector("[data-vm-menu-button]");
    const panel = document.getElementById("vm-nav");
    if (!menuButton || !panel) return;
    const mobileQuery = window.matchMedia("(max-width: 959px)");

    function setOpen(open, returnFocus) {
      menuButton.setAttribute("aria-expanded", open ? "true" : "false");
      panel.classList.toggle("is-open", open);
      menuButton.setAttribute(
        "aria-label",
        open ? VM.t("Close menu", "关闭菜单") : VM.t("Open menu", "打开菜单"),
      );
      menuButton.dataset.labelEn = open ? "Close menu" : "Open menu";
      menuButton.dataset.labelZh = open ? "关闭菜单" : "打开菜单";
      if (open) {
        const first = panel.querySelector("a, button");
        if (first) first.focus();
      } else if (returnFocus) {
        menuButton.focus();
      }
    }

    const isOpen = () => menuButton.getAttribute("aria-expanded") === "true";

    menuButton.addEventListener("click", () => setOpen(!isOpen(), false));
    panel.addEventListener("click", (event) => {
      if (event.target.closest("a") && mobileQuery.matches) setOpen(false, false);
    });
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && isOpen()) setOpen(false, true);
    });
    document.addEventListener("click", (event) => {
      if (isOpen() && !panel.contains(event.target) && !menuButton.contains(event.target)) {
        setOpen(false, false);
      }
    });
    panel.addEventListener("focusout", (event) => {
      if (isOpen() && mobileQuery.matches && event.relatedTarget && !panel.contains(event.relatedTarget) && event.relatedTarget !== menuButton) {
        setOpen(false, false);
      }
    });
    mobileQuery.addEventListener("change", () => setOpen(false, false));

    const links = [...panel.querySelectorAll("[data-vm-nav]")];
    const sections = links
      .map((link) => document.getElementById(link.dataset.vmNav))
      .filter(Boolean);
    const visible = new Map();
    const spy = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => visible.set(entry.target.id, entry.isIntersecting));
        const current = sections.find((section) => visible.get(section.id));
        links.forEach((link) => {
          if (current && link.dataset.vmNav === current.id) {
            link.setAttribute("aria-current", "location");
          } else {
            link.removeAttribute("aria-current");
          }
        });
      },
      { rootMargin: "-35% 0px -60% 0px" },
    );
    sections.forEach((section) => spy.observe(section));
  }

  /* ---------------------------------------------------------------------- */
  /* Institution marquee                                                     */
  /* ---------------------------------------------------------------------- */

  function initMarquee(container) {
    const viewport = container.querySelector(".vm-marquee-viewport");
    const track = container.querySelector(".vm-marquee-track");
    const group = container.querySelector(".vm-marquee-group");
    const toggle = container.querySelector("[data-vm-marquee-toggle]");
    const speed = config.marquee.speedPxPerSec;
    let offset = 0;
    let distance = 0;
    let hover = false;
    let focus = false;
    let userPaused = false;
    let inView = true;
    let removeTick = null;

    function apply() {
      track.style.transform = `translate3d(${(-offset).toFixed(2)}px, 0, 0)`;
    }

    function build() {
      track.querySelectorAll("[data-vm-marquee-clone]").forEach((clone) => clone.remove());
      distance = group.getBoundingClientRect().width;
      if (!distance) return;
      const copies = Math.ceil(viewport.clientWidth / distance) + 1;
      for (let i = 0; i < copies; i += 1) {
        const clone = group.cloneNode(true);
        clone.setAttribute("aria-hidden", "true");
        clone.setAttribute("data-vm-marquee-clone", "");
        clone.inert = true;
        clone.querySelectorAll("a, button").forEach((node) => node.setAttribute("tabindex", "-1"));
        track.appendChild(clone);
      }
      offset %= distance;
      apply();
      container.style.setProperty("--vm-marquee-distance", `${distance}px`);
    }

    function tick(dt) {
      offset = (offset + (speed * dt) / 1000) % distance;
      apply();
    }

    function running() {
      return VM.motion.enabled() && !userPaused && !hover && !focus && inView && distance > 0;
    }

    function sync() {
      if (running()) {
        if (!removeTick) removeTick = VM.ticker.add(tick);
      } else if (removeTick) {
        removeTick();
        removeTick = null;
      }
      container.dataset.state = removeTick ? "running" : "paused";
      if (toggle) {
        toggle.dataset.labelEn = userPaused ? "Resume institution scroll" : "Pause institution scroll";
        toggle.dataset.labelZh = userPaused ? "继续机构名称滚动" : "暂停机构名称滚动";
        toggle.setAttribute("aria-label", VM.t(toggle.dataset.labelEn, toggle.dataset.labelZh));
      }
    }

    viewport.addEventListener("pointerenter", (event) => {
      if (event.pointerType !== "touch") {
        hover = true;
        sync();
      }
    });
    viewport.addEventListener("pointerleave", () => {
      hover = false;
      sync();
    });
    viewport.addEventListener("focusin", (event) => {
      focus = true;
      // Bring the focused (original, non-clone) item fully into view.
      if (VM.motion.enabled()) {
        const item = event.target.closest(".vm-marquee-item") || event.target;
        const left = item.offsetLeft;
        const right = left + item.offsetWidth;
        const inset = config.marquee.focusInsetPx;
        if (left - offset < inset || right - offset > viewport.clientWidth - inset) {
          offset = Math.max(0, left - inset);
          apply();
        }
      }
      sync();
    });
    viewport.addEventListener("focusout", (event) => {
      if (!viewport.contains(event.relatedTarget)) {
        focus = false;
        sync();
      }
    });
    if (toggle) {
      toggle.addEventListener("click", () => {
        userPaused = !userPaused;
        sync();
      });
    }

    new IntersectionObserver((entries) => {
      inView = entries[entries.length - 1].isIntersecting;
      sync();
    }).observe(container);

    // Group width changes on font load, language switch and resize.
    let lastWidth = 0;
    let lastViewport = 0;
    new ResizeObserver(() => {
      const width = group.getBoundingClientRect().width;
      if (Math.abs(width - lastWidth) > 0.5 || Math.abs(viewport.clientWidth - lastViewport) > 0.5) {
        lastWidth = width;
        lastViewport = viewport.clientWidth;
        build();
        sync();
      }
    }).observe(viewport);
    const groupObserver = new ResizeObserver(() => {
      const width = group.getBoundingClientRect().width;
      if (Math.abs(width - lastWidth) > 0.5) {
        lastWidth = width;
        build();
        sync();
      }
    });
    groupObserver.observe(group);
    document.addEventListener("vm:langchange", () => {
      build();
      sync();
    });
    if (document.fonts) document.fonts.ready.then(() => {
      build();
      sync();
    });
    document.addEventListener("vm:motionchange", () => {
      build();
      sync();
    });

    build();
    sync();

    VM.marquee = {
      state: () => ({
        offset,
        distance,
        running: Boolean(removeTick),
        userPaused,
        clones: track.querySelectorAll("[data-vm-marquee-clone]").length,
      }),
    };
  }

  /* ---------------------------------------------------------------------- */
  /* One-off reveal of section groups                                        */
  /* ---------------------------------------------------------------------- */

  function initReveal() {
    if (!VM.motion.enabled()) return;
    const items = [...document.querySelectorAll("[data-vm-reveal]")];
    const fold = window.innerHeight * 0.92;
    const pending = items.filter((item) => item.getBoundingClientRect().top > fold);
    pending.forEach((item) => item.classList.add("vm-reveal-pending"));
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.remove("vm-reveal-pending");
          observer.unobserve(entry.target);
        });
      },
      { threshold: config.reveal.threshold, rootMargin: "0px 0px -6% 0px" },
    );
    pending.forEach((item) => observer.observe(item));
  }

  /* ---------------------------------------------------------------------- */
  /* Research workflow progress (follows native scrolling, both directions)  */
  /* ---------------------------------------------------------------------- */

  function initFlow(section) {
    const list = section.querySelector(".vm-flow-steps");
    const steps = [...section.querySelectorAll(".vm-flow-step")];
    const nodes = steps.map((step) => step.querySelector(".vm-flow-node"));
    const track = section.querySelector(".vm-flow-track");
    const vertical = window.matchMedia("(max-width: 767px)");
    let scheduled = false;
    let progress = -1;

    function centers() {
      const base = track.getBoundingClientRect();
      return nodes.map((node) => {
        const rect = node.getBoundingClientRect();
        return vertical.matches
          ? rect.top + rect.height / 2 - base.top
          : rect.left + rect.width / 2 - base.left;
      });
    }

    function update() {
      scheduled = false;
      let p = 1;
      if (VM.motion.enabled()) {
        const vh = window.innerHeight;
        const top = list.getBoundingClientRect().top;
        const start = vh * config.flow.startViewport;
        const end = vh * config.flow.endViewport;
        p = Math.min(1, Math.max(0, (start - top) / (start - end)));
      }
      const segments = nodes.length - 1;
      const position = p * segments;
      const c = centers();
      const index = Math.min(segments - 1, Math.floor(position));
      const local = position - index;
      const length = c[index] + (c[index + 1] - c[index]) * local - c[0];
      track.style.setProperty("--vm-flow-fill", `${Math.max(0, length).toFixed(1)}px`);
      track.style.setProperty("--vm-flow-start", `${c[0].toFixed(1)}px`);
      track.style.setProperty("--vm-flow-span", `${(c[segments] - c[0]).toFixed(1)}px`);
      const current = Math.min(segments, Math.floor(position + 0.02));
      steps.forEach((step, i) => {
        step.dataset.state = i < current ? "passed" : i === current ? "current" : "upcoming";
        if (i === current) step.setAttribute("aria-current", "step");
        else step.removeAttribute("aria-current");
      });
      progress = p;
      section.dataset.progress = p.toFixed(3);
    }

    function schedule() {
      if (!scheduled) {
        scheduled = true;
        requestAnimationFrame(update);
      }
    }

    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    vertical.addEventListener("change", schedule);
    document.addEventListener("vm:motionchange", schedule);
    document.addEventListener("vm:langchange", schedule);
    update();
    VM.flow = { progress: () => progress };
  }

  /* ---------------------------------------------------------------------- */
  /* Project media tilt (media only; text stays still)                       */
  /* ---------------------------------------------------------------------- */

  function initTilt() {
    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
    document.querySelectorAll("[data-vm-tilt]").forEach((card) => {
      const media = card.querySelector(".vm-work-media");
      card.addEventListener("pointermove", (event) => {
        if (event.pointerType === "touch" || !finePointer.matches || !VM.motion.enabled()) return;
        const rect = media.getBoundingClientRect();
        const nx = Math.max(-1, Math.min(1, ((event.clientX - rect.left) / rect.width) * 2 - 1));
        const ny = Math.max(-1, Math.min(1, ((event.clientY - rect.top) / rect.height) * 2 - 1));
        media.style.setProperty("--vm-tilt-x", `${(-ny * config.tilt.maxDeg).toFixed(2)}deg`);
        media.style.setProperty("--vm-tilt-y", `${(nx * config.tilt.maxDeg).toFixed(2)}deg`);
      });
      card.addEventListener("pointerleave", () => {
        media.style.removeProperty("--vm-tilt-x");
        media.style.removeProperty("--vm-tilt-y");
      });
    });
  }

  /* ---------------------------------------------------------------------- */
  /* GitHub star count (existing behaviour; Shields JSON, static fallback)   */
  /* ---------------------------------------------------------------------- */

  function initStarCount() {
    const starCount = document.getElementById("vm-star-count");
    if (!window.fetch || !starCount) return;
    fetch("https://img.shields.io/github/stars/VeryMath/verymath.github.io.json", {
      headers: { Accept: "application/json" },
    })
      .then((response) => {
        if (!response.ok) {
          throw new Error("Shields star count unavailable");
        }
        return response.json();
      })
      .then((badge) => {
        const rawCount = badge.value || badge.message;
        const count = Number(String(rawCount).replace(/,/g, ""));
        if (Number.isFinite(count) && count >= 0) {
          starCount.textContent = count.toLocaleString("en-US");
          starCount.setAttribute("aria-label", count + (count === 1 ? " star" : " stars"));
        }
      })
      .catch(() => {
        starCount.setAttribute("aria-label", "Star count unavailable");
      });
  }

  /* ---------------------------------------------------------------------- */

  setLanguage(initialLang);
  applyMotion();
  document.addEventListener("vm:langchange", applyMotion);
  initNavigation();
  document.querySelectorAll("[data-vm-marquee]").forEach(initMarquee);
  initReveal();
  document.querySelectorAll("[data-vm-flow]").forEach(initFlow);
  initTilt();
  initStarCount();
})();
