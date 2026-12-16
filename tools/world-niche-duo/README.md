# World Niche Duo renderer

This offline tool renders the portfolio preview from the device geometry in `model.mjs` and the app and hand images in `textures/`. It uses installed Google Chrome and FFmpeg with the libx264 encoder. Install the pinned authoring dependencies once with `npm ci` in this directory.

- `npm run bake` writes the video and both WebP stills to `public/world-niche/`.
- `npm run bake -- --preview /tmp/duo-poses` writes nine full-size poses, ordered from closed to open, and a `poses.jpg` contact sheet in that directory.
- `npm run bake -- --stills-only` refreshes just the two endpoint stills.

Each pose renders at 1296×1200 and downsamples to 864×800. The video samples 121 evenly spaced poses at 60 fps. The closed frame starts at 0 seconds and the fully open frame starts at 2 seconds. H.264 keyframes are four frames apart to support seeking in either direction.

## Device and artwork

The model uses a 164.6 × 117.8 mm open chassis, two 5.2 mm leaves and an 11.3 mm closed stack. The cover has a short corner radius at the spine and a larger radius at the free edge. A single texture bends around the inner fold and flattens into one display. The early wrist turn reveals the stacked rails before the hinge opens. The shape and motion reference Apple's [technical specifications](https://www.apple.com/iphone-duo/specs/), [Duo design guide](https://developer.apple.com/design/human-interface-guidelines/designing-for-iphone-duo) and [product animation](https://www.apple.com/iphone-duo/).

The two full-resolution screen textures use the [World Niche 2.0 travel fixture](https://github.com/RedaB2/WorldNiche/blob/4b96608a49bb4a583d1b4340bcb123915cdb7f4e/marketing/app-store/2.0/README.md). The committed WebPs are all the renderer needs to rebuild the movie and endpoint stills.

- `cover.webp` is Passport on a folded iPhone Duo (1398×2034). To recapture, use an unsigned Debug build of 2.0 (24) from the linked revision on a fresh iOS 27.2 Duo simulator. Use light appearance, English (US), default text size and the 9:41 status bar. Launch with `-worldniche-skip-intro -worldniche-reading-fixture ready -worldniche-social-fixture travel` and select Passport. Capture the full display with `xcrun simctl io <UDID> screenshot --display=primary --mask=alpha cover.png`.
- `inner.webp` uses the native [Journal timeline](https://github.com/RedaB2/WorldNiche/blob/4b96608a49bb4a583d1b4340bcb123915cdb7f4e/marketing/app-store/2.0/source/duo/02-journal.png) (2853×2007). For the rounded corners, use the alpha channel of a `primary-1` screenshot with `--mask=alpha`, rotated to landscape. Preserve the Journal RGB pixels. Encode both textures as WebP at quality 95 with the original dimensions.
- `hand.webp` is the masked [World Niche portrait grip](https://github.com/RedaB2/WorldNiche/blob/d3a1d3a675aeb12313fd1957f8e790cc0ee30911/apps/web/landing-site/assets/hand-phone.png). Its 1264×1225 canvas is registered to a 982-pixel-wide open handset. A textured depth mesh keeps the fingertips behind the moving leaf and the thumb against the fixed rail.
