# dqlinh.dev · The Room

An Astro portfolio featuring an interactive 3D workspace. If WebGL is unavailable
or the scene fails to load, the page shows a static image of the room. The
wordmark opens the About dialog and its profile links even without WebGL.

## Room controls

- **View:** Drag or use the arrow keys to rotate. Zoom with the mouse wheel, a two-finger pinch, the zoom buttons, or `+` and `-`. When zoomed in, drag with two fingers or hold `Shift` while dragging to pan. Press `Home` or `0` to reset both the angle and zoom.
- **Mobile page zoom:** When the browser is zoomed in, pinching and panning control the page. Room gestures resume at 100% browser zoom.
- **Desk:** Select the monitor to open GitHub or the notebook to open the About dialog. Tap the cat to wake it up.
- **Sit down:** Select the chair to enter a first-person desk view with a terminal. Type `help` for commands (`about`, `github`, `weather`, `radio lofi`, `light night`, `pet`, …). Press `Escape` or **Stand up** to leave.
- **Discovery:** Hover or focus an object to reveal its label. Select **Explore** to highlight all seven objects and use their labels as controls. Select it again or press `Escape` to hide the labels. On touch devices, a brief preview runs once per session and stops on interaction. Reduced motion skips the preview.
- **Sound effects:** Room actions share the radio volume and mute button. Camera sounds are rate-limited during continuous input.
- **Lighting:** Use the lamp to switch between day and night. Automatic mode uses twilight lighting within an hour of Hanoi sunrise and sunset. If those times are unavailable it uses 06:00 and 18:00. The selected mode persists across language changes during the session.
- **Weather:** Select the window or temperature to see Hanoi conditions, humidity, wind, sunrise and sunset from [Open-Meteo](https://open-meteo.com/) (CC BY 4.0). Weather updates every 15 minutes while the page is visible. If the connection drops, the room still follows Hanoi time and the window offers a retry button.
- **Radio:** By default, the radio tries to play rain at 20% volume on page load. If the browser blocks autoplay, playback waits for the first interaction. Use the speaker button to turn sound on or off. Select the station name or the radio to adjust the volume or choose rain, birds, café, or generative music (lofi, ambient, synthwave, acoustic). The browser remembers the station, volume, and on/off setting on this device when local storage is available.
- **Motion:** The pause button controls the coffee steam and the cat. The cat flicks its tail, yawns, blinks, twitches an ear, occasionally hops off the cushion for a walk on the rug, and purrs after three quick pets. Its tap target follows it. These animations pause automatically when the device requests reduced motion.

## Development and deployment

- `pnpm install` installs dependencies.
- `pnpm dev` starts the development server.
- `node --test` runs the tests.
- `pnpm build` builds the site in `dist/`.
- `pnpm run deploy` deploys the site with Wrangler.

A Worker route serves `dqlinh.dev`, with DNS managed externally.
`linhdq.site` remains a custom domain on the same Worker.

## Contributor notes

Write all project documentation and notes in English. Keep user-facing content
localized in both English and Vietnamese.

- `src/pages/[...lang].astro` serves English by default at `/` and Vietnamese at `/vi/`.
- `src/i18n.js` contains translations for the interface and About dialog.
- `src/room.js` defines the Three.js scene, lighting, and camera controls.
- `src/interaction.js` handles Hanoi time, dialogs, and lighting controls.
- `src/terminal.js` runs the first-person desk terminal; `src/music.js` synthesizes the music stations.
- `src/effects.js` generates the short action sounds. `src/radio.js` handles playback, volume, mute and ambient sound.
- To re-export the desk lamp, run `sculta eval --strict --scene --out public/lamp.glb assets/lamp.sculta`. Preserve the part names when editing the model.
- After changing the scene, capture the transparent canvas again for `public/room.webp` and `public/night.webp`. Capture the full page in daylight mode for `public/share.jpg` and `public/share-en.jpg`.
- `public/fonts/` contains Be Vietnam Pro Medium and Bold, licensed under the SIL Open Font License.
