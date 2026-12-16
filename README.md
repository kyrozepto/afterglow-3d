# Afterglow

Open **Afterglow.html** in a WebGL 2 browser. This self-contained version works offline. The scene starts at the kitchen and loops automatically. Sound starts muted.

Drag or swipe to look around. Scroll or pinch to zoom. Move the pointer or tap the scene to bring the controls back.

| Key | Action |
| --- | --- |
| Arrow keys | Look around |
| + / − | Zoom in or out |
| Home or R | Return to the original view |
| Space | Pause or resume the animation |
| M | Toggle the original soundtrack |
| T | Toggle the automatic tour |
| F | Toggle fullscreen where supported |
| H | Hide or show controls |

## The scene

All visible scene elements are generated in code. The camera can look all the way around, straight up and straight down from a fixed position. The framing is closest to the supplied animation on a 16∶9 screen. Narrow displays reveal more of the ceiling and floor.

The original MP4 served as the visual and timing reference. It is excluded from both builds. The only media asset is `src/kitchen.m4a`, the original soundtrack. Animation runs independently of audio playback. No image textures, background plates or video frames are loaded.

- `src/model.js` builds and batches meshes, ink contours and cel shading. The room uses centimetres.
- `src/kitchen.js`, `src/props.js` and `src/apartment.js` model the kitchen and the imagined continuation of the apartment.
- `src/curves.js`, `src/cook.js` and `src/cat.js` triangulate hand-authored Bézier paths into articulated cel layers. These characters are designed for the fixed viewing position.
- `src/cast.js` places the characters, saucepan, blue flame and steam. The cooking and cat actions repeat every 15.084 seconds.
- `src/evening.js`, `src/atmosphere.js`, `src/glow.js` and `src/aquarium.js` generate the sky, skyline, birds, particles, lamp halos and swimming fish.

## Project

Use Node.js 22.20 or a compatible newer release. Run `npm ci` to install the locked dependencies.

| Command | Result |
| --- | --- |
| `npm run dev` | Start the local Vite server |
| `npm run build` | Create the static site in `dist/` and the independent `Afterglow.html` file |
| `npm run preview` | Serve the production build locally |
| `npm test` | Test the standalone build offline in installed Chrome, including touch emulation |

To serve the animation on a website, copy the contents of `dist/` to a static host. The browser can also open the single HTML file without a server.

Optional URL settings include `?tour` for a continuous tour and `?clean` to hide the controls. For example, `?yaw=90&pitch=-8&fov=62&clean` starts at the sunset window. All angles are in degrees. The field of view is vertical.
