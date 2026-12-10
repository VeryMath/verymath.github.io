(function () {
  "use strict";

  const ns = "http://www.w3.org/2000/svg";
  const hoverQuery = window.matchMedia("(hover: hover) and (pointer: fine)");
  const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  const artwork = [
    {
      source: "research-manuscript.webp",
      className: "vm-artwork-manuscript",
      viewBox: "0 0 1648 928",
      svg: `
        <defs>
          <filter id="vm-manuscript-glow" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="6" />
          </filter>
          <filter id="vm-manuscript-trail-soften" x="-80%" y="-80%" width="260%" height="260%">
            <feGaussianBlur stdDeviation="2.8" />
          </filter>
          <linearGradient id="vm-manuscript-trail-gradient" gradientUnits="userSpaceOnUse">
            <stop offset="0" stop-color="#b14b67" stop-opacity="0" />
            <stop offset="0.4" stop-color="#a93c5b" stop-opacity="0.40" />
            <stop offset="0.8" stop-color="#9c2f50" stop-opacity="0.82" />
            <stop offset="1" stop-color="#92253f" stop-opacity="0.98" />
          </linearGradient>
        </defs>
        <ellipse class="vm-manuscript-glow" cx="566" cy="300" rx="85" ry="53" />
        <path class="vm-manuscript-ring" pathLength="1" d="M636 289 C629 262 602 251 574 252 C524 249 487 274 484 307 C482 335 515 350 560 350 C599 350 635 329 636 289 Z" />
        <path class="vm-manuscript-arrow" pathLength="1" d="M630 337 C704 359 783 426 794 495" />
        <path class="vm-manuscript-arrowhead" pathLength="1" d="M779 482 L798 499 L800 475" />
        <path class="vm-manuscript-handoff-guide" d="M798 499 C803 517 819 565 844 584" />
        <path class="vm-manuscript-centerline-guide"
          d="M844 584
             C932 621 970 693 1061 694
             C1120 697 1176 668 1181 603
             C1190 546 1165 496 1092 494
             C1020 483 919 540 844 584
             C758 624 661 686 591 687
             C526 689 490 661 500 616
             C508 559 544 526 615 515
             C675 503 756 547 844 584 Z" />
        <path class="vm-manuscript-trail-halo" d="" />
        <path class="vm-manuscript-centerline-rider" d="" />
        <circle class="vm-manuscript-trail-tip-halo" cx="798" cy="499" r="7" />
        <circle class="vm-manuscript-trail-tip" cx="798" cy="499" r="2.8" />
      `,
    },
    {
      source: "textbook-learning.webp",
      className: "vm-artwork-textbook",
      viewBox: "0 0 1672 941",
      svg: `
        <defs>
          <radialGradient id="vm-book-vertex-glow">
            <stop offset="0" stop-color="#a22e4c" stop-opacity="0.52" />
            <stop offset="0.38" stop-color="#a22e4c" stop-opacity="0.16" />
            <stop offset="1" stop-color="#a22e4c" stop-opacity="0" />
          </radialGradient>
          <filter id="vm-book-edge-glow" x="-80%" y="-80%" width="260%" height="260%">
            <feGaussianBlur stdDeviation="3.4" />
          </filter>
          <clipPath id="vm-book-clip-integral" clipPathUnits="userSpaceOnUse">
            <rect class="vm-book-ink-wipe vm-book-ink-wipe-integral" x="886" y="188" width="211" height="140" />
          </clipPath>
          <clipPath id="vm-book-clip-sum" clipPathUnits="userSpaceOnUse">
            <rect class="vm-book-ink-wipe vm-book-ink-wipe-sum" x="906" y="370" width="106" height="139" />
          </clipPath>
          <clipPath id="vm-book-clip-pi" clipPathUnits="userSpaceOnUse">
            <rect class="vm-book-ink-wipe vm-book-ink-wipe-pi" x="916" y="567" width="100" height="74" />
          </clipPath>
          <clipPath id="vm-book-clip-pi-rest" clipPathUnits="userSpaceOnUse">
            <rect x="916" y="567" width="100" height="74" />
          </clipPath>
          <filter id="vm-book-ink-wine" color-interpolation-filters="sRGB">
            <feColorMatrix type="matrix" values="
              0 0 0 0 0.65
              0 0 0 0 0.16
              0 0 0 0 0.29
              -0.44 -0.44 -0.44 0 1.28" />
          </filter>
          <filter id="vm-book-ink-pi" color-interpolation-filters="sRGB">
            <feColorMatrix type="matrix" values="
              0 0 0 0 0.73
              0 0 0 0 0.14
              0 0 0 0 0.29
              -1 -1 -1 0 2.72" />
          </filter>
          <filter id="vm-book-ink-black" color-interpolation-filters="sRGB">
            <feColorMatrix type="matrix" values="
              0 0 0 0 0.15
              0 0 0 0 0.14
              0 0 0 0 0.16
              -1 -1 -1 0 2.72" />
          </filter>
        </defs>
        <g class="vm-book-geometry-highlights">
          <path class="vm-book-triangle-halo vm-book-halo-first" pathLength="1" d="M576.5 362 L473 533" />
          <path class="vm-book-triangle-halo vm-book-halo-second" pathLength="1" d="M576.5 362 L674 533" />
          <path class="vm-book-triangle-halo vm-book-halo-third" pathLength="1" d="M473 534 L674 534" />
          <path class="vm-book-triangle-side vm-book-side-first" pathLength="1" d="M576.5 362 L473 533" />
          <path class="vm-book-triangle-side vm-book-side-second" pathLength="1" d="M576.5 362 L674 533" />
          <path class="vm-book-triangle-side vm-book-side-third" pathLength="1" d="M473 534 L674 534" />
          <circle class="vm-book-vertex vm-book-vertex-center" cx="574" cy="535" r="32" fill="url(#vm-book-vertex-glow)" />
        </g>
        <g class="vm-book-original-ink">
          <image class="vm-book-pi-rest"
            href="/assets/img/textbook-learning.webp" x="0" y="0" width="1672" height="941"
            preserveAspectRatio="none" clip-path="url(#vm-book-clip-pi-rest)" filter="url(#vm-book-ink-black)" />
          <image class="vm-book-ink vm-book-ink-integral"
            href="/assets/img/textbook-learning.webp" x="0" y="0" width="1672" height="941"
            preserveAspectRatio="none" clip-path="url(#vm-book-clip-integral)" filter="url(#vm-book-ink-wine)" />
          <image class="vm-book-ink vm-book-ink-sum"
            href="/assets/img/textbook-learning.webp" x="0" y="0" width="1672" height="941"
            preserveAspectRatio="none" clip-path="url(#vm-book-clip-sum)" filter="url(#vm-book-ink-wine)" />
          <image class="vm-book-ink vm-book-ink-pi"
            href="/assets/img/textbook-learning.webp" x="0" y="0" width="1672" height="941"
            preserveAspectRatio="none" clip-path="url(#vm-book-clip-pi)" filter="url(#vm-book-ink-pi)" />
        </g>
      `,
    },
  ];

  function initializeCenterlineRider(media, overlay) {
    const card = media.closest("a.vm-work");
    const arrowhead = overlay.querySelector(".vm-manuscript-arrowhead");
    const handoff = overlay.querySelector(".vm-manuscript-handoff-guide");
    const centerline = overlay.querySelector(".vm-manuscript-centerline-guide");
    const rider = overlay.querySelector(".vm-manuscript-centerline-rider");
    const halo = overlay.querySelector(".vm-manuscript-trail-halo");
    const tip = overlay.querySelector(".vm-manuscript-trail-tip");
    const tipHalo = overlay.querySelector(".vm-manuscript-trail-tip-halo");
    const gradient = overlay.querySelector("#vm-manuscript-trail-gradient");
    if (!card || !arrowhead || !handoff || !centerline || !rider || !halo || !tip || !tipHalo || !gradient) {
      throw new Error("Manuscript animation requires its arrow, centerline and trail");
    }

    const handoffLength = handoff.getTotalLength();
    const circuitLength = centerline.getTotalLength();
    if (handoffLength <= 0 || circuitLength <= 0) {
      throw new Error("Manuscript animation paths must have positive length");
    }

    const entrySpeed = 255;
    const circuitSpeed = 365;
    const trailLength = 48;
    let frameId = null;
    let startedAt = null;
    let previousFrame = null;
    let headDistance = 0;

    function canAnimate() {
      return document.documentElement.dataset.vmMotion === "on"
        && !reducedMotionQuery.matches
        && !document.hidden
        && ((hoverQuery.matches && media.matches(":hover")) || card.matches(":focus-visible"));
    }

    function pointAt(distance) {
      if (distance <= handoffLength) {
        return handoff.getPointAtLength(distance);
      }
      return centerline.getPointAtLength((distance - handoffLength) % circuitLength);
    }

    function stop() {
      if (frameId !== null) cancelAnimationFrame(frameId);
      frameId = null;
      startedAt = null;
      previousFrame = null;
      headDistance = 0;
      rider.setAttribute("d", "");
      halo.setAttribute("d", "");
      tip.style.opacity = "0";
      tipHalo.style.opacity = "0";
    }

    function drawTrail() {
      const tailDistance = Math.max(0, headDistance - trailLength);
      const visibleLength = headDistance - tailDistance;
      if (visibleLength < 0.6) return;

      const sections = Math.max(6, Math.ceil(visibleLength / 2.6));
      const points = [];
      for (let index = 0; index <= sections; index += 1) {
        points.push(pointAt(tailDistance + visibleLength * index / sections));
      }

      const left = [];
      const right = [];
      for (let index = 0; index <= sections; index += 1) {
        const before = points[Math.max(0, index - 1)];
        const after = points[Math.min(sections, index + 1)];
        const dx = after.x - before.x;
        const dy = after.y - before.y;
        const magnitude = Math.hypot(dx, dy);
        if (magnitude < 0.0001) throw new Error("Manuscript trail has a degenerate tangent");

        const width = 0.2 + 2.9 * Math.pow(index / sections, 1.3);
        const nx = -dy / magnitude;
        const ny = dx / magnitude;
        const position = points[index];
        left.push(`${position.x + nx * width} ${position.y + ny * width}`);
        right.push(`${position.x - nx * width} ${position.y - ny * width}`);
      }
      const outline = `M${left.join(" L")} L${right.reverse().join(" L")} Z`;
      rider.setAttribute("d", outline);
      halo.setAttribute("d", outline);

      const tail = points[0];
      const head = points[sections];
      gradient.setAttribute("x1", String(tail.x));
      gradient.setAttribute("y1", String(tail.y));
      gradient.setAttribute("x2", String(head.x));
      gradient.setAttribute("y2", String(head.y));
      for (const dot of [tip, tipHalo]) {
        dot.setAttribute("cx", String(head.x));
        dot.setAttribute("cy", String(head.y));
      }
      const appearance = Math.min(1, headDistance / 22);
      tip.style.opacity = String(appearance);
      tipHalo.style.opacity = String(appearance * 0.26);
    }

    function tick(timestamp) {
      if (!canAnimate()) {
        stop();
        return;
      }
      if (startedAt === null) {
        startedAt = timestamp;
        previousFrame = timestamp;
      }

      const elapsed = timestamp - startedAt;
      const delta = Math.min(48, timestamp - previousFrame);
      previousFrame = timestamp;
      const easeIn = 1 - Math.exp(-elapsed / 410);
      const circuitProgress = Math.max(0, Math.min(1, (headDistance - handoffLength) / 100));
      const speedTransition = circuitProgress * circuitProgress * (3 - 2 * circuitProgress);
      const currentSpeed = entrySpeed + (circuitSpeed - entrySpeed) * speedTransition;
      const pacing = 0.92 + 0.08 * Math.sin(headDistance / 125);
      headDistance += currentSpeed * easeIn * pacing * delta / 1000;
      drawTrail();
      frameId = requestAnimationFrame(tick);
    }

    // 箭头尖端完成后，光线从尖端自然生长，沿同一路径进入环带。
    arrowhead.addEventListener("animationend", (event) => {
      if (event.target !== arrowhead || event.animationName !== "vm-artwork-write") return;
      if (!canAnimate() || frameId !== null) return;
      frameId = requestAnimationFrame(tick);
    });

    media.addEventListener("pointerleave", () => {
      if (!canAnimate()) stop();
    });
    card.addEventListener("focusout", () => {
      if (!canAnimate()) stop();
    });
    window.addEventListener("blur", stop);
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) stop();
    });
    hoverQuery.addEventListener("change", stop);
    reducedMotionQuery.addEventListener("change", stop);
  }

  for (const media of document.querySelectorAll(".vm-work-media-artwork")) {
    const img = media.querySelector("img");
    if (!img) throw new Error("Artwork card is missing its image");

    const item = artwork.find((entry) => img.getAttribute("src").endsWith(entry.source));
    if (!item) continue;

    const overlay = document.createElementNS(ns, "svg");
    overlay.classList.add("vm-artwork-overlay");
    overlay.setAttribute("viewBox", item.viewBox);
    overlay.setAttribute("preserveAspectRatio", "xMidYMid meet");
    overlay.setAttribute("aria-hidden", "true");
    overlay.setAttribute("focusable", "false");
    overlay.innerHTML = item.svg;

    media.classList.add(item.className);
    media.append(overlay);
    if (item.className === "vm-artwork-manuscript") {
      initializeCenterlineRider(media, overlay);
    }
  }
})();
