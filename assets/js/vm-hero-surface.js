/*
 * Homepage hero illustration: the surface z = f(x, y), its floor contours and
 * the gradient-flow path defined in vm-surface-math.js.
 *
 * Modes
 *   webgl      Three.js scene (WebGL2 required by three r187).
 *   static-svg Top-down contour map drawn from the same f, used when WebGL2 is
 *              not available (or forced with ?vm-visual=static).
 *
 * Motion (parameters in VM_CONFIG.hero): a 1.2 s path reveal, then a ~6 s loop
 * in which one node travels the path at constant arc-length speed for 5 s,
 * holds at x* for 1 s and fades out/in across the loop seam. Pointer movement
 * over the figure rotates the whole scene group (surface, path, node, label
 * anchors) by at most ±5° yaw and ±3° pitch.
 */
import {
  SURFACE,
  f,
  grad,
  gradientFlow,
  resampleByArcLength,
  sampleGrid,
  contourSegments,
} from "./vm-surface-math.js";

const VM = window.VM;
const config = window.VM_CONFIG.hero;
const figure = document.querySelector("[data-vm-hero-visual]");

const DEG = Math.PI / 180;
const HEIGHT_SCALE = 1.0;
const FLOOR_GAP = 0.62;
const PATH_SAMPLES = 160;
const TUBE_SEGMENTS = 320;

function cssColor(name) {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
}

function supportsWebGL2() {
  if (new URLSearchParams(window.location.search).get("vm-visual") === "static") return false;
  const probe = document.createElement("canvas");
  const gl = probe.getContext("webgl2");
  if (!gl) return false;
  const loseContext = gl.getExtension("WEBGL_lose_context");
  if (loseContext) loseContext.loseContext();
  return true;
}

function smoothstep(a, b, x) {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
}

function edgeFade(x, y) {
  return smoothstep(0.6, 0.98, Math.hypot(x, y) / SURFACE.halfWidth);
}

/** Path state for an elapsed time (ms) on the animation clock. */
function pathState(elapsed) {
  const { revealMs, travelMs, holdMs, fadeInMs, fadeOutMs, trailFraction } = config;
  if (elapsed < revealMs) {
    const t = elapsed / revealMs;
    return { reveal: 1 - Math.pow(1 - t, 3), head: 0, alpha: 0, trail: 0, cycle: 0 };
  }
  const local = elapsed - revealMs;
  const period = travelMs + holdMs;
  const cycle = Math.floor(local / period);
  const phase = local - cycle * period;
  if (phase < travelMs) {
    return {
      reveal: 1,
      head: phase / travelMs,
      alpha: Math.min(1, phase / fadeInMs),
      trail: trailFraction,
      cycle,
    };
  }
  const hold = phase - travelMs;
  const fadeStart = holdMs - fadeOutMs;
  return {
    reveal: 1,
    head: 1,
    alpha: hold < fadeStart ? 1 : Math.max(0, 1 - (hold - fadeStart) / fadeOutMs),
    trail: trailFraction * Math.max(0, 1 - hold / (holdMs * 0.6)),
    cycle,
  };
}

/* ------------------------------------------------------------------------ */
/* Shared controller: visibility, motion preference, pointer, loop wiring.  */
/* ------------------------------------------------------------------------ */

function createController(view) {
  const stage = figure.querySelector("[data-vm-hero-stage]");
  const ring = figure.querySelector(".vm-hero-ring");
  const state = {
    elapsed: 0,
    frames: 0,
    inView: true,
    yaw: 0,
    pitch: 0,
    targetYaw: 0,
    targetPitch: 0,
    path: pathState(0),
  };
  let removeTick = null;
  let staticDirty = true;

  const motionOn = () => VM.motion.enabled();

  function frame(dt) {
    state.elapsed += dt;
    const k = 1 - Math.exp(-dt / config.pointerSmoothingMs);
    state.yaw += (state.targetYaw - state.yaw) * k;
    state.pitch += (state.targetPitch - state.pitch) * k;
    state.path = pathState(state.elapsed);
    state.frames += 1;
    view.render(state);
  }

  function renderStatic() {
    state.yaw = 0;
    state.pitch = 0;
    state.targetYaw = 0;
    state.targetPitch = 0;
    state.path = { reveal: 1, head: 1, alpha: 0, trail: 0, cycle: 0 };
    view.render(state);
    staticDirty = false;
  }

  function sync() {
    const active = motionOn() && state.inView;
    if (active && !removeTick) {
      removeTick = VM.ticker.add(frame);
    } else if (!active && removeTick) {
      removeTick();
      removeTick = null;
    }
    if (!motionOn() && staticDirty) renderStatic();
    if (motionOn()) staticDirty = true;
    figure.dataset.vmHeroRunning = removeTick ? "true" : "false";
  }

  function onPointerMove(event) {
    if (event.pointerType === "touch") return;
    const rect = stage.getBoundingClientRect();
    const px = event.clientX - rect.left;
    const py = event.clientY - rect.top;
    ring.style.transform = `translate3d(${px}px, ${py}px, 0)`;
    stage.classList.add("is-pointer");
    if (!motionOn()) return;
    const nx = Math.max(-1, Math.min(1, (px / rect.width) * 2 - 1));
    const ny = Math.max(-1, Math.min(1, (py / rect.height) * 2 - 1));
    state.targetYaw = nx * config.maxYawDeg * DEG;
    state.targetPitch = ny * config.maxPitchDeg * DEG;
  }

  function onPointerLeave() {
    stage.classList.remove("is-pointer");
    state.targetYaw = 0;
    state.targetPitch = 0;
  }

  const observer = new IntersectionObserver((entries) => {
    state.inView = entries[entries.length - 1].isIntersecting;
    sync();
  });
  const resizeObserver = new ResizeObserver(() => {
    view.resize();
    if (!removeTick) view.render(state);
  });

  stage.addEventListener("pointermove", onPointerMove);
  stage.addEventListener("pointerleave", onPointerLeave);
  document.addEventListener("vm:motionchange", sync);
  observer.observe(figure);
  resizeObserver.observe(stage);

  function destroy() {
    if (removeTick) removeTick();
    removeTick = null;
    observer.disconnect();
    resizeObserver.disconnect();
    stage.removeEventListener("pointermove", onPointerMove);
    stage.removeEventListener("pointerleave", onPointerLeave);
    document.removeEventListener("vm:motionchange", sync);
    view.dispose();
  }

  window.addEventListener("pagehide", (event) => {
    if (!event.persisted) destroy();
  });

  view.resize();
  sync();
  if (removeTick === null) view.render(state);

  return {
    state,
    destroy,
    isRunning: () => Boolean(removeTick),
  };
}

/* ------------------------------------------------------------------------ */
/* WebGL view                                                               */
/* ------------------------------------------------------------------------ */

async function createWebGLView() {
  const THREE = await import("../lib/three/three-vm.min.js");
  const stage = figure.querySelector("[data-vm-hero-stage]");
  const labels = [...stage.querySelectorAll("[data-vm-anchor]")];

  const bg = new THREE.Color(cssColor("--vm-bg"));
  const accent = new THREE.Color(cssColor("--vm-accent"));
  const glow = cssColor("--vm-accent-glow");
  const muted = new THREE.Color(cssColor("--vm-muted"));
  const gridColor = new THREE.Color(cssColor("--vm-hero-grid"));
  const contourColor = new THREE.Color(cssColor("--vm-hero-contour"));

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "low-power" });
  renderer.setClearColor(0x000000, 0);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, config.maxPixelRatio));
  renderer.domElement.className = "vm-hero-canvas";
  stage.prepend(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 4 / 3, 0.1, 60);
  camera.position.set(1.6, 4.3, 9.6);
  camera.lookAt(0.15, -0.35, 0);

  const group = new THREE.Group();
  scene.add(group);

  const grid = sampleGrid(config.meshResolution);
  const mid = (grid.min + grid.max) / 2;
  const toWorld = (x, y, lift = 0) =>
    new THREE.Vector3(x, (f(x, y) - mid) * HEIGHT_SCALE + lift, -y);
  const floorY = (grid.min - mid) * HEIGHT_SCALE - FLOOR_GAP;
  const w = SURFACE.halfWidth;
  const disposables = [];
  const track = (item) => {
    disposables.push(item);
    return item;
  };

  const mix = (a, b, t) => a.clone().lerp(b, t);

  // Surface mesh: white, with fixed Lambert shading baked into vertex colours.
  {
    const n = config.meshResolution;
    const positions = new Float32Array((n + 1) * (n + 1) * 3);
    const indices = [];
    for (let j = 0; j <= n; j += 1) {
      for (let i = 0; i <= n; i += 1) {
        const x = -w + (2 * w * i) / n;
        const y = -w + (2 * w * j) / n;
        const p = toWorld(x, y);
        positions.set([p.x, p.y, p.z], (j * (n + 1) + i) * 3);
        if (i < n && j < n) {
          const a = j * (n + 1) + i;
          const b = a + 1;
          const c = a + n + 1;
          const d = c + 1;
          indices.push(a, c, b, b, c, d);
        }
      }
    }
    const geometry = track(new THREE.BufferGeometry());
    geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geometry.setIndex(indices);
    geometry.computeVertexNormals();
    const normals = geometry.getAttribute("normal");
    const light = new THREE.Vector3(-0.35, 0.85, 0.4).normalize();
    const colors = new Float32Array(positions.length);
    const white = new THREE.Color(1, 1, 1);
    for (let k = 0; k < normals.count; k += 1) {
      const ndl = Math.max(0, normals.getX(k) * light.x + normals.getY(k) * light.y + normals.getZ(k) * light.z);
      const shade = 0.84 + 0.16 * ndl;
      const x = positions[k * 3];
      const y = -positions[k * 3 + 2];
      const color = mix(white.clone().multiplyScalar(shade), bg, edgeFade(x, y));
      colors.set([color.r, color.g, color.b], k * 3);
    }
    geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    const material = track(
      new THREE.MeshBasicMaterial({
        vertexColors: true,
        side: THREE.DoubleSide,
        polygonOffset: true,
        polygonOffsetFactor: 1,
        polygonOffsetUnits: 1,
      }),
    );
    group.add(new THREE.Mesh(geometry, material));
  }

  // Grid lines on the surface (one LineSegments draw call).
  {
    const lines = config.gridLines;
    const samples = 96;
    const positions = [];
    const colors = [];
    const push = (x, y) => {
      const p = toWorld(x, y);
      positions.push(p.x, p.y, p.z);
      const c = mix(gridColor, bg, edgeFade(x, y));
      colors.push(c.r, c.g, c.b);
    };
    for (let l = 0; l <= lines; l += 1) {
      const fixed = -w + (2 * w * l) / lines;
      for (let s = 0; s < samples; s += 1) {
        const a = -w + (2 * w * s) / samples;
        const b = -w + (2 * w * (s + 1)) / samples;
        push(a, fixed);
        push(b, fixed);
        push(fixed, a);
        push(fixed, b);
      }
    }
    const geometry = track(new THREE.BufferGeometry());
    geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
    geometry.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
    const material = track(new THREE.LineBasicMaterial({ vertexColors: true }));
    group.add(new THREE.LineSegments(geometry, material));
  }

  // Level sets {f = c} on the floor plane (one LineSegments draw call).
  {
    const contourGrid = sampleGrid(config.contourResolution);
    const positions = [];
    const colors = [];
    const levels = config.contourLevels;
    for (let k = 0; k < levels; k += 1) {
      const level = contourGrid.min + 0.02 + ((contourGrid.max - contourGrid.min - 0.12) * (k + 0.5)) / levels;
      for (const [x1, y1, x2, y2] of contourSegments(contourGrid, level)) {
        positions.push(x1, floorY, -y1, x2, floorY, -y2);
        const c1 = mix(contourColor, bg, edgeFade(x1, y1));
        const c2 = mix(contourColor, bg, edgeFade(x2, y2));
        colors.push(c1.r, c1.g, c1.b, c2.r, c2.g, c2.b);
      }
    }
    const geometry = track(new THREE.BufferGeometry());
    geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
    geometry.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
    const material = track(new THREE.LineBasicMaterial({ vertexColors: true }));
    group.add(new THREE.LineSegments(geometry, material));
  }

  // Gradient-flow path, resampled by 3D arc length so the node speed is even.
  const flow = gradientFlow();
  const resampled = resampleByArcLength(flow, PATH_SAMPLES, ([x, y]) => [x, (f(x, y) - mid) * HEIGHT_SCALE, y]);
  const curve = new THREE.CatmullRomCurve3(
    resampled.points.map(([x, y]) => toWorld(x, y, 0.025)),
    false,
    "centripetal",
  );
  curve.arcLengthDivisions = 1000;

  const pathGeometry = track(new THREE.TubeGeometry(curve, TUBE_SEGMENTS, 0.017, 8, false));
  const indicesPerSegment = 8 * 6;
  const pathMaterial = track(new THREE.MeshBasicMaterial({ color: accent }));
  const pathMesh = new THREE.Mesh(pathGeometry, pathMaterial);
  group.add(pathMesh);

  const trailGeometry = track(new THREE.TubeGeometry(curve, TUBE_SEGMENTS, 0.032, 8, false));
  const trailMaterial = track(
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: {
        uHead: { value: 0 },
        uTrail: { value: config.trailFraction },
        uAlpha: { value: 0 },
        uColor: { value: new THREE.Color(glow) },
      },
      vertexShader: `
        varying float vArc;
        void main() {
          vArc = uv.x;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform float uHead;
        uniform float uTrail;
        uniform float uAlpha;
        uniform vec3 uColor;
        varying float vArc;
        void main() {
          float d = uHead - vArc;
          if (d < 0.0 || d > uTrail || uTrail <= 0.0) discard;
          float a = 1.0 - d / uTrail;
          gl_FragColor = vec4(uColor, a * a * uAlpha);
          #include <colorspace_fragment>
        }
      `,
    }),
  );
  const trailMesh = new THREE.Mesh(trailGeometry, trailMaterial);
  trailMesh.renderOrder = 2;
  group.add(trailMesh);

  // Endpoints x0 and x*.
  const dotGeometry = track(new THREE.SphereGeometry(1, 16, 12));
  const startDot = new THREE.Mesh(dotGeometry, pathMaterial);
  startDot.scale.setScalar(0.05);
  startDot.position.copy(curve.getPointAt(0));
  const endDot = new THREE.Mesh(dotGeometry, pathMaterial);
  endDot.scale.setScalar(0.065);
  endDot.position.copy(curve.getPointAt(1));
  group.add(startDot, endDot);

  // Moving node: white core, glow-red ring, short soft halo (canvas sprite).
  const nodeTexture = (() => {
    const size = 128;
    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d");
    const c = size / 2;
    const halo = ctx.createRadialGradient(c, c, 0, c, c, c);
    halo.addColorStop(0, "rgba(216, 91, 115, 0.55)");
    halo.addColorStop(0.45, "rgba(216, 91, 115, 0.22)");
    halo.addColorStop(1, "rgba(216, 91, 115, 0)");
    ctx.fillStyle = halo;
    ctx.fillRect(0, 0, size, size);
    ctx.beginPath();
    ctx.arc(c, c, size * 0.15, 0, Math.PI * 2);
    ctx.fillStyle = glow;
    ctx.fill();
    ctx.beginPath();
    ctx.arc(c, c, size * 0.09, 0, Math.PI * 2);
    ctx.fillStyle = "#ffffff";
    ctx.fill();
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    return track(texture);
  })();
  const nodeMaterial = track(
    new THREE.SpriteMaterial({ map: nodeTexture, transparent: true, depthTest: false, depthWrite: false }),
  );
  const node = new THREE.Sprite(nodeMaterial);
  node.scale.setScalar(0.42);
  node.renderOrder = 3;
  group.add(node);

  // ∇f(x0): the ascent direction at x0, drawn tangent to the surface.
  const x0 = flow[0];
  const g0 = grad(x0[0], x0[1]);
  const g0norm = Math.hypot(g0[0], g0[1]);
  const ascent = new THREE.Vector3(g0[0] / g0norm, g0norm * HEIGHT_SCALE, -g0[1] / g0norm).normalize();
  const arrowStart = curve.getPointAt(0);
  const arrowEnd = arrowStart.clone().addScaledVector(ascent, 0.62);
  const arrowMaterial = track(new THREE.LineBasicMaterial({ color: muted }));
  const arrowGeometry = track(new THREE.BufferGeometry().setFromPoints([arrowStart, arrowEnd]));
  group.add(new THREE.Line(arrowGeometry, arrowMaterial));
  const headGeometry = track(new THREE.ConeGeometry(0.035, 0.11, 12));
  const headMaterial = track(new THREE.MeshBasicMaterial({ color: muted }));
  const arrowHead = new THREE.Mesh(headGeometry, headMaterial);
  arrowHead.position.copy(arrowEnd);
  arrowHead.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), ascent);
  group.add(arrowHead);

  // Dashed drop from x* on the surface to its projection on the contour floor.
  const xStar = flow[flow.length - 1];
  const starSurface = toWorld(xStar[0], xStar[1]);
  const starFloor = new THREE.Vector3(xStar[0], floorY, -xStar[1]);
  const dropGeometry = track(new THREE.BufferGeometry().setFromPoints([starSurface, starFloor]));
  const dropMaterial = track(new THREE.LineDashedMaterial({ color: muted, dashSize: 0.06, gapSize: 0.05 }));
  const drop = new THREE.Line(dropGeometry, dropMaterial);
  drop.computeLineDistances();
  group.add(drop);

  const anchors = {
    surface: toWorld(-1.5, 0.3, 0.32),
    x0: arrowStart.clone(),
    grad: arrowEnd.clone().addScaledVector(ascent, 0.08),
    xstar: starFloor.clone(),
  };

  const projected = new THREE.Vector3();
  let width = 1;
  let height = 1;
  let nodeScreen = { x: 0, y: 0 };

  function project(vector) {
    projected.copy(vector).applyMatrix4(group.matrixWorld).project(camera);
    return { x: ((projected.x + 1) / 2) * width, y: ((1 - projected.y) / 2) * height };
  }

  function resize() {
    const rect = stage.getBoundingClientRect();
    width = Math.max(1, Math.round(rect.width));
    height = Math.max(1, Math.round(rect.height));
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, config.maxPixelRatio));
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    // Keep the whole surface in frame on narrow (portrait-ish) stages.
    camera.fov = camera.aspect < 1.2 ? 30 + (1.2 - camera.aspect) * 22 : 30;
    camera.updateProjectionMatrix();
  }

  function render(state) {
    group.rotation.set(state.pitch, state.yaw, 0);
    group.updateMatrixWorld(true);

    const { reveal, head, alpha, trail } = state.path;
    pathGeometry.setDrawRange(0, Math.round(reveal * TUBE_SEGMENTS) * indicesPerSegment);
    startDot.visible = reveal > 0;
    endDot.visible = reveal >= 1;
    trailMaterial.uniforms.uHead.value = head;
    trailMaterial.uniforms.uTrail.value = trail;
    trailMaterial.uniforms.uAlpha.value = alpha;
    node.visible = alpha > 0.001;
    nodeMaterial.opacity = alpha;
    node.position.copy(curve.getPointAt(head));
    nodeScreen = project(node.position);

    renderer.render(scene, camera);

    for (const label of labels) {
      const point = project(anchors[label.dataset.vmAnchor]);
      label.style.transform = `translate3d(${point.x.toFixed(1)}px, ${point.y.toFixed(1)}px, 0)`;
    }
    stage.classList.add("is-ready");
  }

  function dispose() {
    for (const item of disposables) item.dispose();
    renderer.dispose();
    renderer.domElement.remove();
  }

  return {
    mode: "webgl",
    resize,
    render,
    dispose,
    nodeScreen: () => nodeScreen,
    project: (name) => project(anchors[name]),
    pathScreenPoints: (count) =>
      Array.from({ length: count }, (_, i) => project(curve.getPointAt(i / (count - 1)))),
    drawCalls: () => renderer.info.render.calls,
  };
}

/* ------------------------------------------------------------------------ */
/* Static SVG view (no WebGL2): top-down level sets of the same f.          */
/* ------------------------------------------------------------------------ */

function createStaticView() {
  const stage = figure.querySelector("[data-vm-hero-stage]");
  const ns = "http://www.w3.org/2000/svg";
  const size = 600;
  const scale = size / (2 * SURFACE.halfWidth + 0.4);
  const sx = (x) => size / 2 + x * scale;
  const sy = (y) => size / 2 - y * scale;
  const el = (name, attrs, text) => {
    const node = document.createElementNS(ns, name);
    for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, value);
    if (text) node.textContent = text;
    return node;
  };

  const svg = el("svg", {
    class: "vm-hero-static",
    viewBox: `0 0 ${size} ${size}`,
    "aria-hidden": "true",
    focusable: "false",
  });
  const contourGrid = sampleGrid(config.contourResolution);
  const levels = config.contourLevels + 4;
  let d = "";
  for (let k = 0; k < levels; k += 1) {
    const level = contourGrid.min + 0.02 + ((contourGrid.max - contourGrid.min - 0.12) * (k + 0.5)) / levels;
    for (const [x1, y1, x2, y2] of contourSegments(contourGrid, level)) {
      d += `M${sx(x1).toFixed(1)} ${sy(y1).toFixed(1)}L${sx(x2).toFixed(1)} ${sy(y2).toFixed(1)}`;
    }
  }
  svg.append(el("path", { d, class: "vm-hero-static-contours" }));

  const flow = gradientFlow();
  const pathD = flow
    .filter((_, i) => i % 2 === 0 || i === flow.length - 1)
    .map(([x, y], i) => `${i ? "L" : "M"}${sx(x).toFixed(1)} ${sy(y).toFixed(1)}`)
    .join("");
  svg.append(el("path", { d: pathD, class: "vm-hero-static-path" }));

  const [x0, y0] = flow[0];
  const [xs, ys] = flow[flow.length - 1];
  const g = grad(x0, y0);
  const gn = Math.hypot(g[0], g[1]);
  const ax = sx(x0) + (g[0] / gn) * 56;
  const ay = sy(y0) - (g[1] / gn) * 56;
  svg.append(
    el("line", { x1: sx(x0), y1: sy(y0), x2: ax, y2: ay, class: "vm-hero-static-arrow" }),
    el("circle", { cx: ax, cy: ay, r: 3, class: "vm-hero-static-arrowhead" }),
    el("circle", { cx: sx(x0), cy: sy(y0), r: 5, class: "vm-hero-static-dot" }),
    el("circle", { cx: sx(xs), cy: sy(ys), r: 6, class: "vm-hero-static-dot" }),
    el("text", { x: sx(x0) - 14, y: sy(y0) + 22, class: "vm-hero-static-label" }, "x₀"),
    el("text", { x: ax + 8, y: ay - 6, class: "vm-hero-static-label" }, "∇f(x₀)"),
    el("text", { x: sx(xs) + 10, y: sy(ys) + 20, class: "vm-hero-static-label" }, "x*"),
    el("text", { x: 24, y: 40, class: "vm-hero-static-label" }, "f(x) = c"),
  );
  stage.prepend(svg);
  stage.classList.add("is-ready", "is-static");

  return {
    mode: "static-svg",
    resize() {},
    render() {},
    dispose() {
      svg.remove();
    },
    nodeScreen: () => null,
    project: () => null,
    pathScreenPoints: () => [],
    drawCalls: () => 0,
  };
}

async function init() {
  if (!figure || !VM) return;
  const view = supportsWebGL2() ? await createWebGLView() : createStaticView();
  figure.dataset.vmHeroMode = view.mode;
  const controller = createController(view);
  VM.hero = {
    mode: view.mode,
    isRunning: controller.isRunning,
    destroy: controller.destroy,
    getState: () => ({
      ...controller.state.path,
      elapsed: controller.state.elapsed,
      frames: controller.state.frames,
      yaw: controller.state.yaw / DEG,
      pitch: controller.state.pitch / DEG,
      running: controller.isRunning(),
      node: view.nodeScreen(),
      drawCalls: view.drawCalls(),
    }),
    project: view.project,
    pathScreenPoints: view.pathScreenPoints,
  };
  document.dispatchEvent(new CustomEvent("vm:heroready", { detail: { mode: view.mode } }));
}

init();
