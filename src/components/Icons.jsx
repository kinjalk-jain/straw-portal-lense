const RINGS = [
  [15, 15, '#fff'], [24, 15, '#4aa3ff'], [6, 15, '#37c28b'], [10.5, 7.2, '#ff9d3c'],
  [19.5, 7.2, '#ff6fa8'], [10.5, 22.8, '#ffd84a'], [19.5, 22.8, '#ff4b3a'],
];

export const Logo = () => (
  <svg viewBox="0 0 30 30" fill="none" strokeWidth="2.6" aria-hidden="true">
    {RINGS.map(([cx, cy, c]) => <circle key={c} cx={cx} cy={cy} r="3.4" stroke={c} />)}
  </svg>
);

export const FlipIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 11a8 8 0 0 1 14-4l2 2M20 4v5h-5M20 13a8 8 0 0 1-14 4l-2-2M4 20v-5h5" /></svg>
);

export const CloseIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18" /></svg>
);
