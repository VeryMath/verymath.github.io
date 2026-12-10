(function () {
  "use strict";

  const ns = "http://www.w3.org/2000/svg";
  const artwork = [
    {
      source: "research-manuscript.webp",
      className: "vm-artwork-manuscript",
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
        <path class="vm-manuscript-geometry" pathLength="1" d="M479 676 C568 750 689 697 776 605 C871 514 1072 504 1183 533" />
        <circle class="vm-manuscript-tip" cx="796" cy="498" r="6" />
      `,
    },
    {
      source: "textbook-learning.webp",
      className: "vm-artwork-textbook",
      svg: `
        <defs>
          <linearGradient id="vm-page-fold" x1="0%" y1="10%" x2="100%" y2="90%">
            <stop offset="0" stop-color="#fffcf7" stop-opacity="0.98" />
            <stop offset="0.62" stop-color="#f2eee8" stop-opacity="0.96" />
            <stop offset="1" stop-color="#dcd3c7" stop-opacity="0.83" />
          </linearGradient>
          <radialGradient id="vm-formula-glow">
            <stop offset="0" stop-color="#9b2849" stop-opacity="0.18" />
            <stop offset="1" stop-color="#9b2849" stop-opacity="0" />
          </radialGradient>
        </defs>
        <ellipse class="vm-book-glow" cx="1000" cy="267" rx="204" ry="106" fill="url(#vm-formula-glow)" />
        <path class="vm-book-geometry" pathLength="1" d="M467 527 L566 357 L664 527 Z" />
        <path class="vm-book-underline" pathLength="1" d="M895 315 Q1000 329 1091 310" />
        <path class="vm-book-corner-shadow" d="M1216 169 Q1327 184 1351 305 Q1319 252 1235 219 Z" />
        <path class="vm-book-corner" d="M1243 165 Q1333 181 1339 272 Q1308 234 1234 219 Q1268 197 1243 165 Z" />
        <path class="vm-book-corner-fold" d="M1234 219 Q1285 194 1339 272" />
        <circle class="vm-book-formula-point" cx="990" cy="316" r="6" />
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
    overlay.setAttribute("viewBox", "0 0 1648 928");
    overlay.setAttribute("preserveAspectRatio", "xMidYMid meet");
    overlay.setAttribute("aria-hidden", "true");
    overlay.setAttribute("focusable", "false");
    overlay.innerHTML = item.svg;

    media.classList.add(item.className);
    media.append(overlay);
  }
})();
