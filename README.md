# Peekastraw

A camera filter that shows your face through a round bundle of drinking straws, ready for an Instagram story.

- Live camera or uploaded photo, processed on the device. Pictures are never uploaded anywhere.
- Saves 1080 x 1920 PNG or JPG, rendered at 2160 x 3840 first for clean straw edges.
- Brand tag sits 358 px above the bottom edge, clear of Instagram's reply bar.
- One HTML file. No build step, server or API key.

## Run locally

    python3 -m http.server 8000

Open http://localhost:8000. The camera only works on localhost or HTTPS.

## Deploy

**Vercel:** Add New > Project > import this repo > Framework Preset "Other" > Deploy.

**Render:** New > Static Site > pick this repo > leave Build Command empty > Publish Directory `.`

Every push to `main` redeploys.

## Change the brand

Edit `BRAND` near the end of `index.html`. Once hosted, the tag reads "Try it at <your address>" by itself. Set `site` to override it.
