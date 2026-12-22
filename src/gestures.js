import { DEFAULT_VIEW } from './view.js';
import { STORY } from './engine/renderer.js';

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

// Drag, pinch, scroll and keyboard control of the portal. Returns a cleanup function.
export function attachGestures(canvas, view, { onChange, onSnap }) {
  const points = new Map();
  let startGap = 0;
  let startRadius = 0;
  const gap = () => {
    const [a, b] = [...points.values()];
    return Math.hypot(a[0] - b[0], a[1] - b[1]);
  };
  const move = (dx, dy) => {
    view.x = clamp(view.x + dx, 0, STORY.width);
    view.y = clamp(view.y + dy, 0, STORY.height);
  };
  const resize = (r) => {
    view.r = clamp(r, 170, 620);
  };

  const on = {
    pointerdown(e) {
      canvas.setPointerCapture(e.pointerId);
      points.set(e.pointerId, [e.clientX, e.clientY]);
      if (points.size === 2) {
        startGap = gap();
        startRadius = view.r;
      }
    },
    pointermove(e) {
      const from = points.get(e.pointerId);
      if (!from) return;
      const k = STORY.width / canvas.clientWidth / points.size;
      move((e.clientX - from[0]) * k, (e.clientY - from[1]) * k);
      points.set(e.pointerId, [e.clientX, e.clientY]);
      if (points.size === 2 && startGap) resize((startRadius * gap()) / startGap);
    },
    pointerup(e) {
      points.delete(e.pointerId);
      onChange();
    },
    pointercancel(e) {
      points.delete(e.pointerId);
    },
    wheel(e) {
      e.preventDefault();
      resize(view.r * Math.exp(-e.deltaY * 0.0012));
      onChange();
    },
    dblclick() {
      const { x, y, r } = DEFAULT_VIEW;
      Object.assign(view, { x, y, r });
      onChange();
    },
    keydown(e) {
      const step = { ArrowLeft: [-20, 0], ArrowRight: [20, 0], ArrowUp: [0, -20], ArrowDown: [0, 20] }[e.key];
      if (step) move(...step);
      else if (e.key === '+' || e.key === '=') resize(view.r + 15);
      else if (e.key === '-') resize(view.r - 15);
      else if (e.key === 'Enter') onSnap();
      else return;
      e.preventDefault();
      onChange();
    },
  };
  for (const [type, fn] of Object.entries(on)) canvas.addEventListener(type, fn, { passive: false });
  return () => {
    for (const [type, fn] of Object.entries(on)) canvas.removeEventListener(type, fn);
  };
}
