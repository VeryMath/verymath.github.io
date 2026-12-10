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
        <path class="vm-manuscript-centerline-rider" d="" />
      `,
    },
    {
      source: "textbook-learning.webp",
      className: "vm-artwork-textbook",
      viewBox: "0 0 1672 941",
      svg: `
        <defs>
          <radialGradient id="vm-book-formula-light">
            <stop offset="0" stop-color="#a73756" stop-opacity="0.26" />
            <stop offset="0.55" stop-color="#ad4761" stop-opacity="0.11" />
            <stop offset="1" stop-color="#ad4761" stop-opacity="0" />
          </radialGradient>
        </defs>
        <g class="vm-book-geometry-highlights">
          <path class="vm-book-triangle-side vm-book-side-first" pathLength="1" d="M576.5 362 L473 533" />
          <path class="vm-book-triangle-side vm-book-side-second" pathLength="1" d="M576.5 362 L674 533" />
          <path class="vm-book-triangle-side vm-book-side-third" pathLength="1" d="M473 534 L674 534" />
          <circle class="vm-book-center-point" cx="574" cy="535" r="4" />
        </g>
        <g class="vm-book-formula-lights">
          <ellipse class="vm-book-formula-light vm-book-formula-first" cx="979" cy="258" rx="159" ry="91" />
          <ellipse class="vm-book-formula-light vm-book-formula-second" cx="961" cy="424" rx="129" ry="92" />
          <ellipse class="vm-book-formula-light vm-book-formula-third" cx="956" cy="588" rx="119" ry="75" />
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
    if (!card || !arrowhead || !handoff || !centerline || !rider) {
      throw new Error("Manuscript animation requires a complete arrow and centerline");
    }

    const handoffLength = handoff.getTotalLength();
    const circuitLength = centerline.getTotalLength();
    if (handoffLength <= 0 || circuitLength <= 0) {
      throw new Error("Manuscript animation paths must have positive length");
    }

    const speed = 310;
    const segmentLength = 28;
    let frameId = null;
    let startedAt = null;

    function canAnimate() {
      return document.documentElement.dataset.vmMotion === "on"
        && !reducedMotionQuery.matches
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
      rider.setAttribute("d", "");
    }

    function tick(timestamp) {
      if (!canAnimate()) {
        stop();
        return;
      }
      if (startedAt === null) startedAt = timestamp;

      const head = (timestamp - startedAt) * speed / 1000;
      const tail = Math.max(0, head - segmentLength);
      const distance = head - tail;
      if (distance > 0.5) {
        const segments = Math.max(2, Math.ceil(distance / 3));
        const points = [];
        for (let index = 0; index <= segments; index += 1) {
          const position = pointAt(tail + distance * index / segments);
          points.push(`${index === 0 ? "M" : "L"}${position.x.toFixed(2)} ${position.y.toFixed(2)}`);
        }
        rider.setAttribute("d", points.join(" "));
      }

      frameId = requestAnimationFrame(tick);
    }

    // 等箭头尖端确实绘制完毕，再从尖端连续移动到带面。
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
