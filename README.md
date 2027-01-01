# dqlinh.dev · The Room

**Live: [dqlinh.dev](https://dqlinh.dev)** · [Tiếng Việt](https://dqlinh.dev/vi/)

An Astro portfolio featuring an interactive 3D workspace. If WebGL is unavailable
or the scene fails to load, the page shows a static image of the room. The
wordmark opens the About dialog and its profile links even without WebGL.

<p align="center">
  <a href="https://dqlinh.dev">
    <img src="public/share.jpg" alt="The Room — an interactive isometric workspace" width="720">
  </a>
</p>

The desk lamp switches the room between day and night:

| Day | Night |
| --- | --- |
| ![The room in daylight](public/room.webp) | ![The room at night](public/night.webp) |

## Room controls

- **View:** Drag or use the arrow keys to rotate. Zoom with the mouse wheel, a two-finger pinch, the zoom buttons, or `+` and `-`. When zoomed in, drag with two fingers or hold `Shift` while dragging to pan. Press `Home` or `0` to reset both the angle and zoom.
- **Mobile page zoom:** When the browser is zoomed in, pinching and panning control the page. Room gestures resume at 100% browser zoom.
- **Desk:** Select the monitor for recent public GitHub activity and repositories, or the notebook for About. The activity chart groups up to 100 public events over 28 Hanoi calendar days. GitHub can delay or rate-limit the public feed. The profile link stays available. Data is fetched on demand and reused for ten minutes.
- **Aquarium:** Tap the tank to feed three fish. The motion control also pauses swimming. Selecting the chair moves the camera to the desk; selecting the clock, window or monitor brings that object closer. Reduced motion skips these transitions.
- **Sit down:** Select the chair to enter the desk view. The dock switches between Terminal, Focus, Radio, Profile and Pairs. Type `help` in the terminal for commands, including `focus` and `pairs`. Press `Escape` or **Stand up** to leave.
- **Focus:** Choose a 25-minute work session or a five-minute break. Start, pause, resume or reset the countdown. It keeps running when you stand up. Select the remaining time above the room to return. The timer survives a reload or language change in the same tab if session storage is available.
- **Pairs:** Match six pairs of symbols in twelve cards. Reset shuffles the deck.
- **Clock:** Select the wall clock or the time in the footer to compare Hanoi time and date with your device's local time. The wall clock updates once per minute when motion is paused.
- **Discovery:** Hover or focus an object to reveal its label. Select **Explore** to highlight all nine objects and use their labels as controls. Select it again or press `Escape` to hide the labels. On touch devices, a brief preview runs once per session and stops on interaction. Reduced motion skips the preview.
- **Sound effects:** Rotation and touch zoom are silent. Desktop zoom sounds are rate-limited. Room actions share the radio volume and mute button.
- **Lighting:** Use the lamp to switch between day and night. Automatic mode uses twilight lighting within an hour of Hanoi sunrise and sunset. If those times are unavailable it uses 06:00 and 18:00. The selected mode persists across language changes during the session.
- **Backdrop:** The paper and browser theme color follow the selected lighting and Hanoi weather. Clear daylight stays green, twilight turns peach, and wet weather adds a blue tint.
- **Weather:** Select the window or temperature to see Hanoi conditions, humidity, wind, sunrise and sunset from [Open-Meteo](https://open-meteo.com/) (CC BY 4.0). Weather updates every 15 minutes while the page is visible. If the connection drops, the room still follows Hanoi time and the window offers a retry button.
- **Radio:** New visitors start in Auto at 20% volume. Auto follows Hanoi time independently of the lamp: acoustic in the morning, lo-fi from 10:00, synthwave at dusk and ambient at night. Rain and thunderstorms override the schedule. Select Auto in either player or type `radio auto` in the terminal. Manual choices, volume and mute persist in local storage. If autoplay is blocked, playback waits for the first interaction.
- **Motion:** Pause stops the window, dust, coffee steam and cat. The cat follows nearby pointer movement, visits the keyboard, rests on the rug and purrs after three quick pets. Reduced motion starts the room paused.
- **Calendar:** The calendar on the shelf uses Hanoi time. New Year's Eve and New Year's Day get a star; February 6–8 are marked for Tết 2027.
- **Decor:** Festive lights appear December 30–January 3, Christmas decorations December 12–26, and Tết decorations January 30–February 12, 2027.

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
- `src/desk.js` manages the app dock, focus timer, radio controls and matching game.
- `src/effects.js` generates the short action sounds. `src/radio.js` handles playback, volume, mute and ambient sound.
- To re-export the desk lamp, run `sculta eval --strict --scene --out public/lamp.glb assets/lamp.sculta`. Preserve the part names when editing the model.
- After changing the scene, capture the transparent canvas again for `public/room.webp` and `public/night.webp`. Capture the full page in daylight mode for `public/share.jpg` and `public/share-en.jpg`.
- `public/fonts/` contains Be Vietnam Pro Medium and Bold, licensed under the SIL Open Font License.
