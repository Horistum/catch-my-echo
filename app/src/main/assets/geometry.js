// Copyright (c) 2026 Milan Kucera.
// Horistum — All rights reserved.
// SPDX-License-Identifier: LicenseRef-Horistum-Proprietary

// All sweeps take displacements for the current interval and return a fraction of it.
const EPS = 1e-9;
export function contains(rect, p) {
  return p.x >= rect.x && p.x <= rect.x + rect.w && p.y >= rect.y && p.y <= rect.y + rect.h;
}
export function touchesRect(rect, p, radius) {
  const dx = p.x - Math.max(rect.x, Math.min(p.x, rect.x + rect.w));
  const dy = p.y - Math.max(rect.y, Math.min(p.y, rect.y + rect.h));
  return dx * dx + dy * dy <= radius * radius;
}

export function circleEntry(x, y, dx, dy, radius) {
  const c = x*x + y*y - radius*radius;
  if (c < -EPS) return 0;
  const a = dx*dx + dy*dy;
  const b = x*dx + y*dy;
  if (a < EPS*EPS || b >= 0) return Infinity;
  const discriminant = b*b - a*c;
  if (discriminant < 0) return Infinity;
  const t = Math.max(0, (-b - Math.sqrt(discriminant)) / a);
  return t <= 1 + EPS ? Math.min(1, t) : Infinity;
}

export function boxEntry(rect, p, dx, dy) {
  let enter = 0, leave = 1;
  for (const [pos, step, lo, hi] of [[p.x, dx, rect.x, rect.x+rect.w], [p.y, dy, rect.y, rect.y+rect.h]]) {
    if (Math.abs(step) < EPS) {
      if (pos <= lo || pos >= hi) return Infinity;
    } else {
      const a = (lo-pos)/step, b = (hi-pos)/step;
      enter = Math.max(enter, Math.min(a,b));
      leave = Math.min(leave, Math.max(a,b));
    }
  }
  return enter < leave ? enter : Infinity;
}

// Sweep a circle against the four straight faces and rounded Minkowski corners.
export function wallEntry(rect, p, dx, dy, r) {
  let best = null;
  const face = (t, across, lo, hi, nx, ny) => {
    if (t >= -EPS && t <= 1 && across >= lo && across <= hi && (!best || t < best.t))
      best = { t: Math.max(0,t), nx, ny };
  };
  const x2 = rect.x + rect.w, y2 = rect.y + rect.h;
  if (dx !== 0) {
    const t = ((dx > 0 ? rect.x-r : x2+r)-p.x)/dx;
    face(t, p.y+dy*t, rect.y, y2, dx > 0 ? -1 : 1, 0);
  }
  if (dy !== 0) {
    const t = ((dy > 0 ? rect.y-r : y2+r)-p.y)/dy;
    face(t, p.x+dx*t, rect.x, x2, 0, dy > 0 ? -1 : 1);
  }
  for (const cx of [rect.x,x2]) for (const cy of [rect.y,y2]) {
    const t = circleEntry(p.x-cx, p.y-cy, dx, dy, r);
    if (!Number.isFinite(t) || (best && t >= best.t)) continue;
    const nx = (p.x+t*dx-cx)/r, ny = (p.y+t*dy-cy)/r;
    if ((cx === rect.x ? nx <= 0 : nx >= 0) && (cy === rect.y ? ny <= 0 : ny >= 0) && dx*nx+dy*ny < -EPS)
      best = { t, nx, ny };
  }
  return best;
}
