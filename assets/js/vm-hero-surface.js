/*
 * Homepage hero illustration: the surface z = f(x, y), its floor contours and
 * the gradient-flow path defined in vm-surface-math.js.
 *
 * Modes
 *   webgl      Three.js scene (WebGL2 required by three r187).
 *   static-svg Top-down contour map drawn from the same f, used when WebGL2 is
 *              not available (or forced with ?vm-visual=static).
 *
 * 选点后重新积分负梯度流。曲面和等高线图共用一条轨迹与同一个起点。
 */
const revision = new URL(import.meta.url).search;
const {
  SURFACE,
  f,
  grad,
  gradientFlow,
  isLocalMinimum,
  resampleByArcLength,
  sampleGrid,
  contourSegments,
} = await import(`./vm-surface-math.js${revision}`);

const VM = window.VM;
const config = window.VM_CONFIG.hero;
const figure = document.querySelector("[data-vm-hero-visual]");

const DEG = Math.PI / 180;
const HEIGHT_SCALE = 1.0;
const FLOOR_GAP = 0.94;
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
  return smoothstep(0.68, 1, Math.hypot(x, y) / SURFACE.halfWidth);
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
  // 只改变播放速度，路径仍然由同一条梯度流给出。
  const remaining = 1 - phase / travelMs;
  const head = 1 - Math.max(0, remaining) ** 2;
  const tail = 1 - Math.min(1, Math.max(0, remaining + trailFraction)) ** 2;
  const trail = head - tail;
  if (phase < travelMs) {
    return {
      reveal: 1,
      head,
      alpha: Math.min(1, phase / fadeInMs),
      trail,
      cycle,
    };
  }
  const hold = phase - travelMs;
  const fadeStart = holdMs - fadeOutMs;
  return {
    reveal: 1,
    head: 1,
    alpha: hold < fadeStart ? 1 : Math.max(0, 1 - (hold - fadeStart) / fadeOutMs),
    trail,
    cycle,
  };
}

/* ------------------------------------------------------------------------ */
/* Shared controller: visibility, motion preference, pointer, loop wiring.  */
/* ------------------------------------------------------------------------ */

function createController(view) {
  const stage = figure.querySelector("[data-vm-hero-stage]");
  const status = figure.querySelector("[data-vm-hero-status]");
  const state = {
    elapsed: 0,
    frames: 0,
    inView: true,
    yaw: 0,
    pitch: 0,
    tilt: 0,
    hovering: false,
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
    const target = state.hovering ? config.overviewDeg * DEG : 0;
    const duration = state.hovering ? config.overviewSmoothingMs : config.pointerSmoothingMs;
    state.tilt += (target - state.tilt) * (1 - Math.exp(-dt / duration));
    if (state.moving) state.path = pathState(state.elapsed);
    state.frames += 1;
    view.render(state);
  }

  function renderStatic() {
    state.yaw = 0;
    state.pitch = 0;
    state.tilt = 0;
    state.targetYaw = 0;
    state.targetPitch = 0;
    state.path = { reveal: 1, head: 1, alpha: 0, trail: 0, cycle: 0 };
    view.render(state);
    staticDirty = false;
  }

  function sync() {
    const active = motionOn() && state.inView && view.mode === "webgl";
    if (active && !removeTick) {
      removeTick = VM.ticker.add(frame);
    } else if (!active && removeTick) {
      removeTick();
      removeTick = null;
    }
    if (!active && staticDirty) renderStatic();
    if (active) staticDirty = true;
    figure.dataset.vmHeroRunning = removeTick ? "true" : "false";
  }

  function onPointerMove(event) {
    if (event.pointerType === "touch" || view.mode !== "webgl") return;
    state.hovering = true;
    const rect = stage.getBoundingClientRect();
    const px = event.clientX - rect.left;
    const py = event.clientY - rect.top;
    const nx = Math.max(-1, Math.min(1, (px / rect.width) * 2 - 1));
    const ny = Math.max(-1, Math.min(1, (py / rect.height) * 2 - 1));
    state.targetYaw = nx * config.maxYawDeg * DEG;
    state.targetPitch = ny * config.maxPitchDeg * DEG;
  }

  function onPointerLeave() {
    state.hovering = false;
    state.targetYaw = 0;
    state.targetPitch = 0;
  }

  function setStart(start, selected) {
    const flow = gradientFlow({ ...SURFACE.flow, start });
    state.start = start;
    state.end = flow[flow.length - 1];
    state.moving = flow.length > 1;
    state.elapsed = selected ? config.revealMs : 0;
    state.path = state.moving ? pathState(state.elapsed) : { reveal: 1, head: 1, alpha: 0, trail: 0, cycle: 0 };
    view.setFlow(flow, isLocalMinimum(...state.end));
    stage.classList.toggle("has-selection", selected);
    if (selected) {
      const coords = start.map((n) => n.toFixed(2)).join(", ");
      status.textContent = VM.t("Starting point", "起点") + " (" + coords + ")";
    }
    staticDirty = true;
    sync();
    if (removeTick) view.render(state);
  }

  function onSelect(event) {
    if (event.detail === 0) {
      setStart(state.start, true);
      return;
    }
    const start = view.pick(event.clientX, event.clientY);
    if (start) setStart(start, true);
  }

  function onKeyDown(event) {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const [x, y] = state.start;
    const delta = event.shiftKey ? 0.4 : 0.12;
    const positions = {
      ArrowLeft: [x - delta, y],
      ArrowRight: [x + delta, y],
      ArrowUp: [x, y + delta],
      ArrowDown: [x, y - delta],
      Home: SURFACE.flow.start,
    };
    const start = positions[event.key];
    if (!start) return;
    event.preventDefault();
    const extent = view.mode === "webgl" ? Math.hypot(...start) : Math.max(...start.map(Math.abs));
    if (extent <= SURFACE.halfWidth) setStart(start, true);
  }

  const observer = new IntersectionObserver((entries) => {
    state.inView = entries[entries.length - 1].isIntersecting;
    sync();
  });
  const resizeObserver = new ResizeObserver(() => {
    view.resize();
    if (!removeTick) view.render(state);
  });

  stage.addEventListener("pointerenter", onPointerMove);
  stage.addEventListener("pointermove", onPointerMove);
  stage.addEventListener("pointerleave", onPointerLeave);
  stage.addEventListener("click", onSelect);
  stage.addEventListener("keydown", onKeyDown);
  document.addEventListener("vm:motionchange", sync);
  observer.observe(figure);
  resizeObserver.observe(stage);

  function destroy() {
    if (removeTick) removeTick();
    removeTick = null;
    observer.disconnect();
    resizeObserver.disconnect();
    stage.removeEventListener("pointerenter", onPointerMove);
    stage.removeEventListener("pointermove", onPointerMove);
    stage.removeEventListener("pointerleave", onPointerLeave);
    stage.removeEventListener("click", onSelect);
    stage.removeEventListener("keydown", onKeyDown);
    document.removeEventListener("vm:motionchange", sync);
    view.dispose();
  }

  window.addEventListener("pagehide", (event) => {
    if (!event.persisted) destroy();
  });

  view.resize();
  setStart(SURFACE.flow.start, false);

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
  const THREE = await import(`../lib/three/three-vm.min.js${revision}`);
  const stage = figure.querySelector("[data-vm-hero-stage]");
  const labels = [
    { key: "x0", dx: -0.3, dy: 0.4 },
    { key: "xstar", dx: 0.3, dy: -0.2 },
    { key: "grad", dx: 0.1, dy: -1.1 },
    { key: "surface", dx: -0.5, dy: -1.3 },
  ];
  for (const label of labels) {
    label.element = stage.querySelector(`[data-vm-anchor="${label.key}"]`);
  }

  const bg = new THREE.Color(cssColor("--vm-bg"));
  const accent = new THREE.Color(cssColor("--vm-accent"));
  const muted = new THREE.Color(cssColor("--vm-muted"));
  const gridColor = new THREE.Color(cssColor("--vm-hero-grid"));
  const contourColor = new THREE.Color(cssColor("--vm-hero-contour"));

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "low-power" });
  renderer.setClearColor(0x000000, 0);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, config.maxPixelRatio));
  renderer.domElement.className = "vm-hero-canvas";
  stage.prepend(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(35, 4 / 3, 0.1, 60);
  camera.position.set(1.6, 4.3, 9.6);
  camera.lookAt(0, -0.52, 0);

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

  const raycaster = new THREE.Raycaster();
  let surface;

  // 用曲面高度插值冷暖色，在顶点上计算漫反射。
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
          indices.push(a, b, c, b, d, c);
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
    const basin = new THREE.Color(cssColor("--vm-hero-basin"));
    const peak = new THREE.Color(cssColor("--vm-hero-peak"));
    const shadow = new THREE.Color(cssColor("--vm-hero-shadow"));
    for (let k = 0; k < normals.count; k += 1) {
      const ndl = Math.max(0, normals.getX(k) * light.x + normals.getY(k) * light.y + normals.getZ(k) * light.z);
      const x = positions[k * 3];
      const y = -positions[k * 3 + 2];
      const height = (positions[k * 3 + 1] / HEIGHT_SCALE + mid - grid.min) / (grid.max - grid.min);
      const color = mix(basin, peak, smoothstep(0, 1, height))
        .lerp(shadow, 0.8 * (1 - ndl))
        .lerp(bg, edgeFade(x, y));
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
    surface = new THREE.Mesh(geometry, material);
    group.add(surface);
  }

  function pick(clientX, clientY) {
    const bounds = renderer.domElement.getBoundingClientRect();
    const x = 2 * (clientX - bounds.left) / bounds.width - 1;
    const y = 1 - 2 * (clientY - bounds.top) / bounds.height;
    raycaster.setFromCamera({ x, y }, camera);
    const [hit] = raycaster.intersectObject(surface, false);
    if (!hit) return null;
    const local = surface.worldToLocal(hit.point);
    return Math.hypot(local.x, local.z) < w ? [local.x, -local.z] : null;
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

  // 保留各层等高线的高度，光点经过对应高度时逐层着色。
  const currentHeight = { value: 0 };
  const motionAlpha = { value: 0 };
  {
    const contourGrid = sampleGrid(config.contourResolution);
    const positions = [];
    const elevations = [];
    const levels = config.contourLevels;
    const spacing = (contourGrid.max - contourGrid.min - 0.12) / levels;
    for (let k = 0; k < levels; k += 1) {
      const level = contourGrid.min + 0.02 + spacing * (k + 0.5);
      for (const [x1, y1, x2, y2] of contourSegments(contourGrid, level)) {
        positions.push(x1, floorY, -y1, x2, floorY, -y2);
        elevations.push(level, level);
      }
    }
    const geometry = track(new THREE.BufferGeometry());
    geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
    geometry.setAttribute("elevation", new THREE.Float32BufferAttribute(elevations, 1));
    const material = track(new THREE.ShaderMaterial({
      uniforms: {
        uHeight: currentHeight, uAlpha: motionAlpha,
        uSpacing: { value: spacing }, uRadius: { value: w },
        uBase: { value: contourColor }, uAccent: { value: accent }, uBackground: { value: bg },
      },
      vertexShader: `
        attribute float elevation;
        uniform float uHeight, uAlpha, uSpacing, uRadius;
        uniform vec3 uBase, uAccent, uBackground;
        varying vec3 vColor;
        void main() {
          float intensity = 1.0 - smoothstep(0.0, uSpacing, abs(elevation - uHeight));
          float fade = smoothstep(0.68, 1.0, length(position.xz) / uRadius);
          vColor = mix(mix(uBase, uAccent, intensity * uAlpha), uBackground, fade);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        varying vec3 vColor;
        void main() {
          gl_FragColor = vec4(vColor, 1.0);
          #include <colorspace_fragment>
        }
      `,
    }));
    group.add(new THREE.LineSegments(geometry, material));
  }

  // 将同一份曲面网格投到底面，在着色器中按当前高度描出等高线。
  const levelMaterial = track(new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    depthTest: false,
    uniforms: {
      uFloor: { value: floorY },
      uPoint: { value: new THREE.Vector3() },
      uColor: { value: accent },
      uAlpha: motionAlpha,
      uRadius: { value: w },
    },
    vertexShader: `
      uniform float uFloor;
      varying vec3 vSurface;
      void main() {
        vSurface = position;
        vec3 floorPoint = vec3(position.x, uFloor, position.z);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(floorPoint, 1.0);
      }
    `,
    fragmentShader: `
      varying vec3 vSurface;
      uniform vec3 uPoint;
      uniform vec3 uColor;
      uniform float uAlpha;
      uniform float uRadius;
      void main() {
        float delta = abs(vSurface.y - uPoint.y);
        float pixels = delta / max(fwidth(vSurface.y), 0.00001);
        float line = 1.0 - smoothstep(0.65, 1.85, pixels);
        float fade = 1.0 - smoothstep(0.68, 1.0, length(vSurface.xz) / uRadius);
        float focus = 1.0 - smoothstep(0.25, 2.8, distance(vSurface.xz, uPoint.xz));
        gl_FragColor = vec4(uColor, line * fade * (0.17 + 0.67 * focus) * uAlpha);
        #include <colorspace_fragment>
      }
    `,
  }));
  const activeLevel = new THREE.Mesh(surface.geometry, levelMaterial);
  activeLevel.renderOrder = 1;
  group.add(activeLevel);

  let curve;
  const indicesPerSegment = 8 * 6;
  const pathMaterial = track(new THREE.MeshBasicMaterial({
    color: accent, transparent: true, opacity: 0.88, depthWrite: false,
  }));
  const pathMesh = new THREE.Mesh(undefined, pathMaterial);
  pathMesh.renderOrder = 2;
  group.add(pathMesh);

  const trailMaterial = track(
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: {
        uHead: { value: 0 },
        uTrail: { value: config.trailFraction },
        uAlpha: { value: 0 },
        uColor: { value: accent },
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
  const trailMesh = new THREE.Mesh(undefined, trailMaterial);
  trailMesh.renderOrder = 3;
  group.add(trailMesh);

  // Endpoints x0 and x*.
  const dotGeometry = track(new THREE.SphereGeometry(1, 16, 12));
  const dotMaterial = track(new THREE.MeshBasicMaterial({ color: accent }));
  const startDot = new THREE.Mesh(dotGeometry, dotMaterial);
  startDot.scale.setScalar(0.05);
  const endDot = new THREE.Mesh(dotGeometry, dotMaterial);
  endDot.scale.setScalar(0.065);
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
    halo.addColorStop(0, "rgba(149, 40, 63, 0.42)");
    halo.addColorStop(0.45, "rgba(149, 40, 63, 0.15)");
    halo.addColorStop(1, "rgba(149, 40, 63, 0)");
    ctx.fillStyle = halo;
    ctx.fillRect(0, 0, size, size);
    ctx.beginPath();
    ctx.arc(c, c, size * 0.15, 0, Math.PI * 2);
    ctx.fillStyle = cssColor("--vm-accent");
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
  node.scale.setScalar(0.52);
  node.renderOrder = 6;
  group.add(node);

  const arrowMaterial = track(new THREE.LineBasicMaterial({ color: muted }));
  const arrowGeometry = track(new THREE.BufferGeometry());
  const arrow = new THREE.Line(arrowGeometry, arrowMaterial);
  const headGeometry = track(new THREE.ConeGeometry(0.035, 0.11, 12));
  const headMaterial = track(new THREE.MeshBasicMaterial({ color: muted }));
  const arrowHead = new THREE.Mesh(headGeometry, headMaterial);
  group.add(arrow, arrowHead);

  // 光点和底面投影共用横坐标。每帧只更新线段端点与长度。
  const dropGeometry = track(new THREE.BufferGeometry());
  const distance = new THREE.Float32BufferAttribute([0, 0], 1);
  dropGeometry.setAttribute("lineDistance", distance);
  const dropMaterial = track(new THREE.LineDashedMaterial({
    color: accent, dashSize: 0.045, gapSize: 0.045,
    transparent: true, depthTest: false, depthWrite: false,
  }));
  const drop = new THREE.Line(dropGeometry, dropMaterial);
  drop.frustumCulled = false;
  drop.renderOrder = 4;
  const footMaterial = track(new THREE.MeshBasicMaterial({
    color: accent, transparent: true, depthTest: false, depthWrite: false,
  }));
  const foot = new THREE.Mesh(dotGeometry, footMaterial);
  foot.scale.setScalar(0.043);
  foot.renderOrder = 5;
  group.add(drop, foot);

  const anchors = {
    surface: toWorld(-1.5, 0.3, 0.32),
    x0: startDot.position,
    grad: new THREE.Vector3(),
    xstar: new THREE.Vector3(),
    projection: foot.position,
  };

  function setFlow(flow, minimum) {
    const start = flow[0];
    const end = flow[flow.length - 1];
    startDot.position.copy(toWorld(...start, 0.025));
    endDot.position.copy(toWorld(...end, 0.025));
    anchors.xstar.set(end[0], floorY, -end[1]);
    const [gx, gy] = grad(...start);
    const norm = Math.hypot(gx, gy);
    arrow.visible = arrowHead.visible = norm >= SURFACE.flow.tolerance;
    if (arrow.visible) {
      const ascent = new THREE.Vector3(gx, norm * norm * HEIGHT_SCALE, -gy).normalize();
      arrowHead.position.copy(startDot.position).addScaledVector(ascent, 0.62);
      arrowHead.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), ascent);
      arrowGeometry.setFromPoints([startDot.position, arrowHead.position]);
      arrowGeometry.computeBoundingSphere();
      anchors.grad.copy(arrowHead.position).addScaledVector(ascent, 0.08);
    }
    stage.querySelector('[data-vm-anchor="grad"]').hidden = !arrow.visible;
    stage.querySelector('[data-vm-anchor="xstar"]').hidden = !minimum;
    measureLabels();

    pathMesh.geometry.dispose();
    trailMesh.geometry.dispose();
    pathMesh.visible = trailMesh.visible = flow.length > 1;
    curve = null;
    if (flow.length === 1) return;
    const samples = resampleByArcLength(flow, PATH_SAMPLES, ([x, y]) => [x, f(x, y) * HEIGHT_SCALE, y]);
    curve = new THREE.CatmullRomCurve3(samples.points.map(([x, y]) => toWorld(x, y, 0.025)));
    curve.arcLengthDivisions = 1000;
    pathMesh.geometry = new THREE.TubeGeometry(curve, TUBE_SEGMENTS, 0.015, 8, false);
    trailMesh.geometry = new THREE.TubeGeometry(curve, TUBE_SEGMENTS, 0.032, 8, false);
  }

  const projected = new THREE.Vector3();
  let width = 1;
  let height = 1;
  let nodeScreen = { x: 0, y: 0 };

  function project(vector) {
    projected.copy(vector).applyMatrix4(group.matrixWorld).project(camera);
    return { x: ((projected.x + 1) / 2) * width, y: ((1 - projected.y) / 2) * height };
  }

  // 只在尺寸变化或用户选点时读取布局，转动时直接复用尺寸。
  function measureLabels() {
    for (const label of labels) {
      label.width = label.element.offsetWidth;
      label.height = label.element.offsetHeight;
    }
  }

  function placeLabels() {
    const placed = [];
    for (const { key, element, dx, dy, width: w, height: h } of labels) {
      if (element.hidden) continue;
      const point = project(anchors[key]);
      const left = Math.max(4, Math.min(point.x + dx * w, width - w - 4));
      let top = Math.max(4, Math.min(point.y + dy * h, height - h - 4));
      const nearby = placed.filter((rect) => left < rect.right + 4 && left + w + 4 > rect.left);
      const candidates = [top];
      for (const rect of nearby) candidates.push(rect.top - h - 5, rect.bottom + 5);
      const available = candidates.filter((y) => y >= 3 && y + h <= height - 3
        && nearby.every((rect) => y + h + 4 <= rect.top || y >= rect.bottom + 4));
      if (available.length) {
        top = available.reduce((a, b) => Math.abs(a - top) <= Math.abs(b - top) ? a : b);
      }
      placed.push({ left, top, right: left + w, bottom: top + h });
      element.style.transform = `translate3d(${point.x.toFixed(1)}px, ${point.y.toFixed(1)}px, 0)`;
      element.firstElementChild.style.transform = `translate(${(left - point.x).toFixed(1)}px, ${(top - point.y).toFixed(1)}px)`;
    }
  }

  function resize() {
    const rect = stage.getBoundingClientRect();
    width = Math.max(1, Math.round(rect.width));
    height = Math.max(1, Math.round(rect.height));
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, config.maxPixelRatio));
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    // Keep the whole surface in frame on narrow (portrait-ish) stages.
    camera.fov = 35 + Math.max(0, 1.3 - camera.aspect) * 26;
    // 给靠近观察者的底面投影留出空间。
    camera.setViewOffset(width, height, 0, height * 0.08, width, height);
    measureLabels();
  }

  function render(state) {
    group.rotation.set(state.pitch + state.tilt, state.yaw, 0);
    group.scale.setScalar(1 - 0.13 * state.tilt / (config.overviewDeg * DEG));
    group.updateMatrixWorld(true);

    const { reveal, head, alpha, trail } = state.path;
    pathMesh.geometry.setDrawRange(0, Math.round(reveal * TUBE_SEGMENTS) * indicesPerSegment);
    startDot.visible = reveal > 0;
    endDot.visible = reveal >= 1;
    trailMaterial.uniforms.uHead.value = head;
    trailMaterial.uniforms.uTrail.value = trail;
    trailMaterial.uniforms.uAlpha.value = alpha;
    node.visible = alpha > 0.001;
    nodeMaterial.opacity = alpha;
    if (curve) curve.getPointAt(head, node.position);
    else node.position.copy(startDot.position);
    nodeScreen = project(node.position);
    const { x, z } = node.position;
    state.level = f(x, -z);
    foot.position.set(x, floorY, z);
    const surfacePoint = levelMaterial.uniforms.uPoint.value;
    surfacePoint.set(x, (state.level - mid) * HEIGHT_SCALE, z);
    currentHeight.value = state.level;
    motionAlpha.value = alpha;
    activeLevel.visible = node.visible;
    dropGeometry.setFromPoints([surfacePoint, foot.position]);
    distance.setX(1, surfacePoint.y - floorY);
    distance.needsUpdate = true;
    const visibility = state.moving && VM.motion.enabled() ? alpha : 1;
    dropMaterial.opacity = visibility * 0.72;
    footMaterial.opacity = visibility;

    renderer.render(scene, camera);

    placeLabels();
    stage.classList.add("is-ready");
  }

  function dispose() {
    pathMesh.geometry.dispose();
    trailMesh.geometry.dispose();
    for (const item of disposables) item.dispose();
    renderer.dispose();
    renderer.domElement.remove();
  }

  return {
    mode: "webgl",
    pick,
    setFlow,
    resize,
    render,
    dispose,
    nodeScreen: () => nodeScreen,
    project: (name) => project(anchors[name]),
    pathScreenPoints: (count) => curve
      ? Array.from({ length: count }, (_, i) => project(curve.getPointAt(i / (count - 1))))
      : [project(startDot.position)],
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

  const trajectory = el("g", {});
  svg.append(trajectory, el("text", { x: 24, y: 40, class: "vm-hero-static-label" }, "f(x) = c"));

  function pick(clientX, clientY) {
    const point = new DOMPoint(clientX, clientY).matrixTransform(svg.getScreenCTM().inverse());
    const x = (point.x - size / 2) / scale;
    const y = (size / 2 - point.y) / scale;
    return Math.max(Math.abs(x), Math.abs(y)) <= SURFACE.halfWidth ? [x, y] : null;
  }

  function setFlow(flow, minimum) {
    const [x0, y0] = flow[0];
    const [xs, ys] = flow[flow.length - 1];
    const pathD = flow
      .filter((_, i) => i % 2 === 0 || i === flow.length - 1)
      .map(([x, y], i) => `${i ? "L" : "M"}${sx(x).toFixed(1)} ${sy(y).toFixed(1)}`)
      .join("");
    trajectory.replaceChildren(
      el("path", { d: pathD, class: "vm-hero-static-path" }),
      el("circle", { cx: sx(x0), cy: sy(y0), r: 5, class: "vm-hero-static-dot" }),
      el("circle", { cx: sx(xs), cy: sy(ys), r: 6, class: "vm-hero-static-dot" }),
      el("text", { x: sx(x0) - 12, y: Math.min(size - 6, sy(y0) + 22), class: "vm-hero-static-label" }, "x₀"),
    );
    if (minimum) {
      trajectory.append(el("text", { x: sx(xs) + 10, y: sy(ys) + 20, class: "vm-hero-static-label" }, "x*"));
    }
    const [gx, gy] = grad(x0, y0);
    const norm = Math.hypot(gx, gy);
    if (norm < SURFACE.flow.tolerance) return;
    const ax = sx(x0) + (gx / norm) * 56;
    const ay = sy(y0) - (gy / norm) * 56;
    trajectory.append(
      el("line", { x1: sx(x0), y1: sy(y0), x2: ax, y2: ay, class: "vm-hero-static-arrow" }),
      el("circle", { cx: ax, cy: ay, r: 3, class: "vm-hero-static-arrowhead" }),
      el("text", {
        x: Math.min(size - 74, Math.max(8, ax + 8)),
        y: Math.min(size - 8, Math.max(22, ay - 6)), class: "vm-hero-static-label",
      }, "∇f(x₀)"),
    );
  }
  stage.prepend(svg);
  stage.classList.add("is-ready", "is-static");

  return {
    mode: "static-svg",
    pick,
    setFlow,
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
      tilt: controller.state.tilt / DEG,
      start: [...controller.state.start],
      end: [...controller.state.end],
      level: controller.state.level,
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
