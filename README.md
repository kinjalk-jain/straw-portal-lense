# Peekastraw

A camera with a straw portal filter: a round bundle of about 3,000 drinking straws that turns whatever is behind it into a hazy, colourful honeycomb. Snap it, save it, post it to a story.

- Opens straight into the camera. Swipe between Normal and six straw colours, and tap the ring to take the picture.
- Drag to move the portal, pinch or scroll to resize it, double-tap to reset it.
- Saves 1080 x 1920 PNG or JPG, drawn at 2160 x 3840 first for clean straw edges.
- Pictures are made on the device and never uploaded.
- The tag ends 358 px above the bottom edge, clear of Instagram's reply bar.

## Stack

React 19 and Vite, with exact pinned versions. The effect is a WebGL2 shader with no graphics library. Runtime dependencies: `react`, `react-dom` and one self-hosted font.

## Run

Needs Node 22.12 or newer.

    npm ci
    npm run dev

The camera only works on `localhost` or HTTPS.

    npm run build     # production build in dist/
    npm run preview   # serve that build
    npm run audit     # fails on any known vulnerability

## Deploy

**Vercel:** Add New > Project > import this repo > Deploy. `vercel.json` holds the build settings and security headers.

**Render:** New > Blueprint > pick this repo. `render.yaml` holds the rest.

Every push to `main` redeploys.

## Where things are

| To change | Edit |
|---|---|
| App name and tag | `src/config.js` |
| Straw colours | `src/filters.js` |
| The look of the straws | `src/engine/portal.frag.glsl` |
| Tag design and position | `src/engine/tag.js` |
| Screens | `src/App.jsx`, `src/components/` |
