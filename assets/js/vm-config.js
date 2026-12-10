/*
 * Central motion settings for the VeryMath homepage.
 * Colours live in assets/css/vm-home.css (:root custom properties) and are
 * read from there by the scripts; CSS transition timings also live there.
 */
window.VM_CONFIG = Object.freeze({
  storageKeys: Object.freeze({
    lang: "vm-lang",
    motion: "vm-motion",
  }),
  hero: Object.freeze({
    maxYawDeg: 5,
    maxPitchDeg: 3,
    pointerSmoothingMs: 110,
    maxPixelRatio: 1.75,
    meshResolution: 72,
    gridLines: 36,
    contourResolution: 120,
    contourLevels: 11,
    revealMs: 1200,
    travelMs: 5000,
    holdMs: 1000,
    fadeInMs: 350,
    fadeOutMs: 450,
    trailFraction: 0.1,
  }),
  marquee: Object.freeze({
    speedPxPerSec: 24,
    focusInsetPx: 24,
  }),
  tilt: Object.freeze({
    maxDeg: 3,
    liftPx: 4,
  }),
  reveal: Object.freeze({
    threshold: 0.12,
  }),
  flow: Object.freeze({
    startViewport: 0.82,
    endViewport: 0.36,
  }),
});
