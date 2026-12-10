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
          <radialGradient id="vm-manuscript-strip-light">
            <stop offset="0" stop-color="#a73756" stop-opacity="0.26" />
            <stop offset="0.55" stop-color="#a73756" stop-opacity="0.10" />
            <stop offset="1" stop-color="#a73756" stop-opacity="0" />
          </radialGradient>
          <clipPath id="vm-manuscript-band-clip" clipPathUnits="userSpaceOnUse">
            <path d="M475 641 C476 540 526 485 616 485 C704 486 785 537 848 560 C783 602 714 639 642 652 C551 674 490 666 475 641 Z" />
            <path d="M474 641 C490 688 538 730 607 721 C692 711 766 644 840 564 C799 643 719 711 651 724 C557 748 475 718 474 641 Z" />
            <path d="M838 558 C945 486 1008 453 1088 449 C1186 447 1212 509 1184 557 C1145 627 1040 620 946 593 C897 575 872 564 838 558 Z" />
            <path d="M836 566 C895 631 981 673 1077 670 C1189 668 1228 595 1182 515 C1220 600 1198 700 1110 738 C1029 767 936 724 867 675 C817 641 791 619 764 610 Z" />
          </clipPath>
        </defs>
        <ellipse class="vm-manuscript-glow" cx="566" cy="300" rx="85" ry="53" />
        <path class="vm-manuscript-ring" pathLength="1" d="M636 289 C629 262 602 251 574 252 C524 249 487 274 484 307 C482 335 515 350 560 350 C599 350 635 329 636 289 Z" />
        <path class="vm-manuscript-arrow" pathLength="1" d="M630 337 C704 359 783 426 794 495" />
        <path class="vm-manuscript-arrowhead" pathLength="1" d="M779 482 L798 499 L800 475" />
        <g class="vm-manuscript-surface-lights" clip-path="url(#vm-manuscript-band-clip)">
          <ellipse class="vm-manuscript-strip-focus vm-manuscript-strip-left" cx="599" cy="622" rx="154" ry="119" fill="url(#vm-manuscript-strip-light)" />
          <ellipse class="vm-manuscript-strip-focus vm-manuscript-strip-middle" cx="822" cy="595" rx="132" ry="93" fill="url(#vm-manuscript-strip-light)" />
          <ellipse class="vm-manuscript-strip-focus vm-manuscript-strip-right" cx="1044" cy="602" rx="177" ry="133" fill="url(#vm-manuscript-strip-light)" />
        </g>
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
