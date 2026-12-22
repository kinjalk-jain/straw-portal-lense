// EDIT THIS: the name and tag stamped on every picture.
export const BRAND = {
  name: 'Peekastraw',
  // Leave empty: once hosted, the tag shows the live address by itself.
  site: '',
};

// True when the page is previewed inside Claude, where saving and camera access work differently.
export const inClaude = Boolean(window.claude);

const isLocal = /^(localhost|127\.|\[|$)/.test(location.hostname);
export const SITE = BRAND.site || (inClaude || isLocal ? '' : location.host);
export const SITE_URL = SITE && `https://${SITE}`;
