<p align="center">
  <img src="public/icon.svg" width="104" alt="Peekastraw logo: seven coloured straws, seen end on">
</p>

<h1 align="center">Peekastraw</h1>

<p align="center">
  <em>Peekaboo, through 3,000 drinking straws.</em>
</p>

<p align="center">
  <a href="https://straw-portal-lense.vercel.app"><strong>Try it now: straw-portal-lense.vercel.app</strong></a><br>
  <sub>Best on a phone. Nothing to install.</sub>
</p>

<p align="center">
  <a href="https://github.com/kinjalk-jain/straw-portal-lense/stargazers"><img src="https://img.shields.io/github/stars/kinjalk-jain/straw-portal-lense?style=flat-square&labelColor=0b0a0d&color=ffd84a" alt="GitHub stars"></a>
  <img src="https://img.shields.io/github/package-json/dependency-version/kinjalk-jain/straw-portal-lense/react?style=flat-square&labelColor=0b0a0d&color=4aa3ff" alt="React version">
  <img src="https://img.shields.io/github/package-json/dependency-version/kinjalk-jain/straw-portal-lense/dev/vite?style=flat-square&labelColor=0b0a0d&color=ff6fa8" alt="Vite version">
  <img src="https://img.shields.io/badge/effect-WebGL2-37c28b?style=flat-square&labelColor=0b0a0d" alt="Effect: WebGL2">
  <img src="https://img.shields.io/github/last-commit/kinjalk-jain/straw-portal-lense?style=flat-square&labelColor=0b0a0d&color=ff9d3c" alt="Last commit">
</p>

<p align="center">
  <a href="https://straw-portal-lense.vercel.app"><img src="docs/images/hero.webp" width="100%" alt="A straw portal gliding across a raccoon and changing colour as it stops on its face"></a>
</p>

<p align="center">
  <strong>3,000 straws · 6 colours · 1080 x 1920 pictures · 0 uploads</strong><br>
  <sub>Everything above is real output from the app. The raccoon did not sign up for this.</sub>
</p>

---

People are buying thousands of drinking straws, strapping them into a disc and holding it in front of their face. It looks incredible. It also takes an evening, a lot of rubber bands and a lot of plastic.

Peekastraw is the same trick without the straws. Open it, point your camera, take the picture.

## How it goes

<img src="docs/images/screens.webp" width="100%" alt="Three app screens: the start screen, the live camera with the straw portal, and the finished picture ready to save">

| Do this | Get this |
|---|---|
| Swipe the reel | A different box of straws, or the plain camera |
| Tap the ring | A picture |
| Drag | The portal moves |
| Pinch or scroll | The portal grows or shrinks |
| Double-tap | Everything goes back to the middle |
| Tap the arrows | The other camera |

On a keyboard: arrow keys move, `+` and `-` resize, `Enter` snaps.

## Pick your straws

<img src="docs/images/filters.webp" width="100%" alt="The same raccoon through six straw colours: Original, Sunset, Ocean, Candy, Clear and Midnight">

Want a seventh? It's one line of colours in [`src/filters.js`](src/filters.js).

## Why it doesn't look like a filter

<img src="docs/images/how.webp" width="100%" alt="Close-up of the drawn straws: translucent tubes, thin coloured rings and hazy patches">

A real bundle is a bit of a mess, so this one is too. Each straw carries one small piece of the picture, some point the wrong way, and the dark ones show their colour. It is all one [WebGL2 shader](src/engine/portal.frag.glsl), with no graphics library and no AI.

## Made for stories

<img src="docs/images/tag.webp" width="100%" alt="A finished story picture with Instagram's covered areas marked. The Peekastraw tag sits between them">

Save a PNG for sharpness or a JPG for size. On the live site, the tag also shows the web address, so every story tells people where to find it.

## Run it

You need Node 22.12 or newer.

```bash
git clone https://github.com/kinjalk-jain/straw-portal-lense.git
cd straw-portal-lense
npm ci
npm run dev
```

Browsers only allow the camera on `localhost` or HTTPS.

| Command | What it does |
|---|---|
| `npm run dev` | Starts it locally |
| `npm run build` | Makes the production build in `dist/` |
| `npm run preview` | Serves that build |
| `npm run audit` | Fails if any dependency has a known vulnerability |

## Put it online

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fkinjalk-jain%2Fstraw-portal-lense)

**Vercel:** import the repo and press Deploy. The build settings and security headers are in [`vercel.json`](vercel.json).

**Render:** New > Blueprint, then pick the repo. [`render.yaml`](render.yaml) does the rest.

## Make it yours

| To change | Edit |
|---|---|
| Name and web address on the tag | [`src/config.js`](src/config.js) |
| Straw colours | [`src/filters.js`](src/filters.js) |
| How the straws look | [`src/engine/portal.frag.glsl`](src/engine/portal.frag.glsl) |
| Tag design and position | [`src/engine/tag.js`](src/engine/tag.js) |
| Screens | [`src/App.jsx`](src/App.jsx) and [`src/components/`](src/components) |

## FAQ

**Where do my pictures go?**<br>
Nowhere. They are made on your phone and stay there until you save or share them. There is no server to send them to.

**Can I use it inside Instagram's own camera?**<br>
No. Meta closed Instagram to outside filters in January 2025. Take the picture here, then add it to your story.

**What about Instagram Instants?**<br>
Also no. Instants only accepts photos taken with its own camera.

**Which browsers work?**<br>
It is built for Chrome 87, Edge 88, Firefox 78 and Safari 15, or anything newer.

**Is it safe to depend on?**<br>
It ships React, React DOM and one font. Versions are pinned, Dependabot checks them every week, and `npm audit` found nothing on 22 December 2026. Run `npm run audit` to see where it stands today.

**How many real straws were harmed?**<br>
None. That was the idea.

## Credits

Inspired by [@hhudsonhale's straw portal reel](https://www.instagram.com/reel/DhBBuzgSES8/), which credits the original to [@car0lel0uis](https://www.instagram.com/car0lel0uis/) in 2007. The raccoon was photographed by [Judy Weggelaar](https://pixnio.com/fauna-animals/raccoons/raccoon-procyon-lotor) and is in the public domain (CC0).

Built by [Kinjalk Jain](https://github.com/kinjalk-jain).

<p align="center"><sub>If it made you peek, leave a star.</sub></p>
