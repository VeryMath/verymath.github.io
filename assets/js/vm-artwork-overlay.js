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
          <radialGradient id="vm-manuscript-symbol-light">
            <stop offset="0" stop-color="#a53555" stop-opacity="0.22" />
            <stop offset="0.6" stop-color="#a53555" stop-opacity="0.075" />
            <stop offset="1" stop-color="#a53555" stop-opacity="0" />
          </radialGradient>
          <radialGradient id="vm-manuscript-surface-light">
            <stop offset="0" stop-color="#a53555" stop-opacity="0.15" />
            <stop offset="0.58" stop-color="#a53555" stop-opacity="0.055" />
            <stop offset="1" stop-color="#a53555" stop-opacity="0" />
          </radialGradient>
        </defs>
        <ellipse class="vm-manuscript-focus vm-manuscript-symbol-focus" cx="560" cy="295" rx="116" ry="96" fill="url(#vm-manuscript-symbol-light)" />
        <ellipse class="vm-manuscript-focus vm-manuscript-surface-left" cx="610" cy="608" rx="192" ry="171" fill="url(#vm-manuscript-surface-light)" />
        <ellipse class="vm-manuscript-focus vm-manuscript-surface-right" cx="1010" cy="604" rx="230" ry="179" fill="url(#vm-manuscript-surface-light)" />
      `,
    },
    {
      source: "textbook-learning.webp",
      className: "vm-artwork-textbook",
      viewBox: "0 0 1672 941",
      svg: `
        <defs>
          <radialGradient id="vm-book-geometry-light">
            <stop offset="0" stop-color="#a73756" stop-opacity="0.13" />
            <stop offset="0.55" stop-color="#b54763" stop-opacity="0.055" />
            <stop offset="1" stop-color="#b54763" stop-opacity="0" />
          </radialGradient>
          <radialGradient id="vm-book-formula-light">
            <stop offset="0" stop-color="#a73756" stop-opacity="0.26" />
            <stop offset="0.55" stop-color="#ad4761" stop-opacity="0.11" />
            <stop offset="1" stop-color="#ad4761" stop-opacity="0" />
          </radialGradient>
        </defs>
        <ellipse class="vm-book-geometry-light" cx="565" cy="447" rx="140" ry="175" />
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
