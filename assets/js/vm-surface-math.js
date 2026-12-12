/*
 * Mathematics behind the homepage hero illustration.
 *
 * The figure is a schematic of gradient descent on a smooth surface. It is a
 * teaching illustration, not a VeryMath research result.
 *
 * 绘制区域 D = [-3.6, 3.6] × [-3.6, 3.6]，覆盖外侧山坡上的下降路径。
 *
 *   f(x, y) = q (x^2 + y^2) + sum_k a_k exp(-((x - cx_k)^2 + (y - cy_k)^2) / s_k)
 *
 *   q = 0.03
 *   k = 1: a =  1.00, c = (-1.50,  0.30), s = 1.10   (left hill)
 *   k = 2: a =  1.45, c = ( 1.45,  0.55), s = 0.80   (right hill)
 *   k = 3: a = -0.55, c = ( 0.15, -0.45), s = 1.30   (central basin)
 *
 * Path: the gradient flow  x'(t) = -grad f(x(t)),  x(0) = x0 = (1.05, 0.25),
 * integrated with the classical fourth-order Runge-Kutta method, step
 * h = 0.02, and stopped once |grad f| < 1e-3. It ends at the local minimiser
 * x* ~ (0.152, -0.601) with f(x*) ~ -0.455; the Hessian there is positive
 * definite (det ~ 1.57), so x* is a strict local minimum. Every tangent of
 * the path is parallel to -grad f, so the path is perpendicular to the level
 * sets drawn on the floor.
 *
 * The 3D mesh, the grid lines, the floor contours, the path and the static
 * SVG fallback all evaluate this same f, so they stay mathematically
 * consistent with each other.
 */

export const SURFACE = Object.freeze({
  halfWidth: 3.6,
  q: 0.03,
  bumps: Object.freeze([
    Object.freeze({ a: 1.0, cx: -1.5, cy: 0.3, s: 1.1 }),
    Object.freeze({ a: 1.45, cx: 1.45, cy: 0.55, s: 0.8 }),
    Object.freeze({ a: -0.55, cx: 0.15, cy: -0.45, s: 1.3 }),
  ]),
  flow: Object.freeze({ start: Object.freeze([1.05, 0.25]), step: 0.02, tolerance: 1e-3, maxSteps: 12000 }),
});

export function f(x, y) {
  let value = SURFACE.q * (x * x + y * y);
  for (const b of SURFACE.bumps) {
    const dx = x - b.cx;
    const dy = y - b.cy;
    value += b.a * Math.exp(-(dx * dx + dy * dy) / b.s);
  }
  return value;
}

export function grad(x, y) {
  let gx = 2 * SURFACE.q * x;
  let gy = 2 * SURFACE.q * y;
  for (const b of SURFACE.bumps) {
    const dx = x - b.cx;
    const dy = y - b.cy;
    const e = b.a * Math.exp(-(dx * dx + dy * dy) / b.s);
    gx += (-2 * dx / b.s) * e;
    gy += (-2 * dy / b.s) * e;
  }
  return [gx, gy];
}

// 梯度很小时再检验 Hessian 正定性，避免把鞍点或山峰标成极小点。
export function isLocalMinimum(x, y) {
  if (Math.hypot(...grad(x, y)) >= SURFACE.flow.tolerance) return false;
  let xx = 2 * SURFACE.q;
  let yy = 2 * SURFACE.q;
  let xy = 0;
  for (const { a, cx, cy, s } of SURFACE.bumps) {
    const dx = x - cx;
    const dy = y - cy;
    const factor = (2 * a / s) * Math.exp(-(dx * dx + dy * dy) / s);
    xx += factor * (2 * dx * dx / s - 1);
    yy += factor * (2 * dy * dy / s - 1);
    xy += factor * 2 * dx * dy / s;
  }
  return xx > 0 && xx * yy > xy * xy;
}

// 用 RK4 积分负梯度流，返回从起点到终止位置的采样序列。
export function gradientFlow(options = SURFACE.flow) {
  const h = options.step;
  const velocity = (x, y) => {
    const g = grad(x, y);
    return [-g[0], -g[1]];
  };
  let [x, y] = options.start;
  const points = [[x, y]];
  const finished = () => {
    const norm = Math.hypot(...grad(x, y));
    return norm < options.tolerance && (norm < 1e-10 || isLocalMinimum(x, y));
  };
  if (finished()) return points;
  for (let i = 0; i < options.maxSteps; i += 1) {
    const k1 = velocity(x, y);
    const k2 = velocity(x + (h / 2) * k1[0], y + (h / 2) * k1[1]);
    const k3 = velocity(x + (h / 2) * k2[0], y + (h / 2) * k2[1]);
    const k4 = velocity(x + h * k3[0], y + h * k3[1]);
    x += (h / 6) * (k1[0] + 2 * k2[0] + 2 * k3[0] + k4[0]);
    y += (h / 6) * (k1[1] + 2 * k2[1] + 2 * k3[1] + k4[1]);
    points.push([x, y]);
    if (finished()) break;
  }
  return points;
}

/**
 * Resample a polyline at `count` points equally spaced in arc length.
 * `metric` maps a point to the coordinates in which length is measured
 * (e.g. the 3D position on the surface), so on-screen speed stays even.
 */
export function resampleByArcLength(points, count, metric = (p) => p) {
  const mapped = points.map(metric);
  const cumulative = [0];
  for (let i = 1; i < mapped.length; i += 1) {
    let d2 = 0;
    for (let j = 0; j < mapped[i].length; j += 1) {
      const d = mapped[i][j] - mapped[i - 1][j];
      d2 += d * d;
    }
    cumulative.push(cumulative[i - 1] + Math.sqrt(d2));
  }
  const total = cumulative[cumulative.length - 1];
  const result = [];
  let segment = 1;
  for (let i = 0; i < count; i += 1) {
    const target = (total * i) / (count - 1);
    while (segment < cumulative.length - 1 && cumulative[segment] < target) segment += 1;
    const span = cumulative[segment] - cumulative[segment - 1] || 1;
    const t = Math.min(1, Math.max(0, (target - cumulative[segment - 1]) / span));
    const a = points[segment - 1];
    const b = points[segment];
    result.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
  }
  return { points: result, length: total };
}

/** Sample f on an (n + 1) x (n + 1) grid over D; returns { values, min, max }. */
export function sampleGrid(n) {
  const w = SURFACE.halfWidth;
  const values = new Float64Array((n + 1) * (n + 1));
  let min = Infinity;
  let max = -Infinity;
  for (let j = 0; j <= n; j += 1) {
    for (let i = 0; i <= n; i += 1) {
      const v = f(-w + (2 * w * i) / n, -w + (2 * w * j) / n);
      values[j * (n + 1) + i] = v;
      if (v < min) min = v;
      if (v > max) max = v;
    }
  }
  return { n, values, min, max };
}

/**
 * Level set {f = level} by marching squares on a sampled grid.
 * Returns line segments [[x1, y1, x2, y2], ...] in domain coordinates.
 */
export function contourSegments(grid, level) {
  const { n, values } = grid;
  const w = SURFACE.halfWidth;
  const step = (2 * w) / n;
  const segments = [];
  const at = (i, j) => values[j * (n + 1) + i];
  const lerp = (x0, y0, v0, x1, y1, v1) => {
    const t = (level - v0) / (v1 - v0);
    return [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t];
  };
  for (let j = 0; j < n; j += 1) {
    for (let i = 0; i < n; i += 1) {
      const x0 = -w + i * step;
      const y0 = -w + j * step;
      const x1 = x0 + step;
      const y1 = y0 + step;
      const v00 = at(i, j);
      const v10 = at(i + 1, j);
      const v11 = at(i + 1, j + 1);
      const v01 = at(i, j + 1);
      const crossings = [];
      if ((v00 < level) !== (v10 < level)) crossings.push(lerp(x0, y0, v00, x1, y0, v10));
      if ((v10 < level) !== (v11 < level)) crossings.push(lerp(x1, y0, v10, x1, y1, v11));
      if ((v11 < level) !== (v01 < level)) crossings.push(lerp(x1, y1, v11, x0, y1, v01));
      if ((v01 < level) !== (v00 < level)) crossings.push(lerp(x0, y1, v01, x0, y0, v00));
      if (crossings.length === 2) {
        segments.push([crossings[0][0], crossings[0][1], crossings[1][0], crossings[1][1]]);
      } else if (crossings.length === 4) {
        segments.push([crossings[0][0], crossings[0][1], crossings[1][0], crossings[1][1]]);
        segments.push([crossings[2][0], crossings[2][1], crossings[3][0], crossings[3][1]]);
      }
    }
  }
  return segments;
}
