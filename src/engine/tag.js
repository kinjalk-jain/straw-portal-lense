import { BRAND, SITE } from '../config.js';

// The tag ends 358 px above the bottom edge of a 1080 x 1920 story,
// clear of the area Instagram covers with its reply bar.
export const TAG_TOP = 1400;
const FONT = '"Schibsted Grotesk Variable", system-ui, sans-serif';
const RINGS = ['#fff', '#4aa3ff', '#37c28b', '#ff9d3c', '#ff6fa8', '#ffd84a', '#ff4b3a'];
const SPOTS = [[0, 0], [1, 0], [-1, 0], [-0.5, -0.87], [0.5, -0.87], [-0.5, 0.87], [0.5, 0.87]];

export const loadTagFont = () =>
  document.fonts ? Promise.all([document.fonts.load(`700 44px ${FONT}`), document.fonts.load(`500 27px ${FONT}`)]) : Promise.resolve();

export function drawTag() {
  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 200;
  const c = canvas.getContext('2d');

  c.font = `700 44px ${FONT}`;
  const nameWidth = c.measureText(BRAND.name).width;
  let size = 27;
  c.font = `500 ${size}px ${FONT}`;
  while (c.measureText(SITE).width > 560 && size > 18) c.font = `500 ${--size}px ${FONT}`;
  const siteWidth = SITE ? c.measureText(SITE).width : 0;

  const height = SITE ? 112 : 92;
  const width = Math.max(nameWidth, siteWidth) + 128;
  const x = (1080 - width) / 2;
  const y = 162 - height;
  const middle = y + height / 2;
  const r = height / 2;

  c.fillStyle = '#0b0a0dc2';
  c.beginPath();
  c.arc(x + r, middle, r, Math.PI / 2, Math.PI * 1.5);
  c.arc(x + width - r, middle, r, Math.PI * 1.5, Math.PI / 2);
  c.fill();

  c.lineWidth = 5.5;
  SPOTS.forEach(([a, b], i) => {
    c.strokeStyle = RINGS[i];
    c.beginPath();
    c.arc(x + 56 + a * 20, middle + b * 20, 7.4, 0, 7);
    c.stroke();
  });

  c.fillStyle = '#fff';
  c.font = `700 44px ${FONT}`;
  c.fillText(BRAND.name, x + 94, SITE ? middle + 3 : middle + 15);
  if (SITE) {
    c.globalAlpha = 0.86;
    c.font = `500 ${size}px ${FONT}`;
    c.fillText(SITE, x + 95, middle + 37);
  }
  return canvas;
}
