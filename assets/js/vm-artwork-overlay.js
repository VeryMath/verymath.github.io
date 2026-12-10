(function () {
  "use strict";

  const ns = "http://www.w3.org/2000/svg";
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
        <path class="vm-manuscript-centerline-rider" pathLength="1"
          d="M844 584
             C756 547 675 503 615 515
             C544 526 508 559 500 616
             C490 661 526 689 591 687
             C661 686 758 624 844 584
             C919 540 1020 483 1092 494
             C1165 496 1190 546 1181 603
             C1176 668 1120 697 1061 694
             C970 693 932 621 844 584 Z" />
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
  }
})();
