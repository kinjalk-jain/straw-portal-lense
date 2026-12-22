import { FILTERS } from './filters.js';

const KEY = 'peekastraw-2';
export const DEFAULT_VIEW = { x: 540, y: 790, r: 375, filter: 1, mirror: true };

export function loadView() {
  const view = { ...DEFAULT_VIEW };
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? '{}');
    for (const k of Object.keys(view)) if (typeof saved[k] === typeof view[k]) view[k] = saved[k];
  } catch {
    // Storage can be blocked. Defaults are fine.
  }
  if (!FILTERS[view.filter]) view.filter = 1;
  return view;
}

export function saveView(view) {
  try {
    localStorage.setItem(KEY, JSON.stringify(view));
  } catch {
    // Storage can be blocked. Nothing to do.
  }
}
