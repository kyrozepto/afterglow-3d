# Afterglow

Open **Afterglow.html** in a WebGL 2 browser. This self-contained version works offline. The scene starts at the kitchen and loops automatically. Sound starts muted.

Press **C** or tap the skyline icon to look out over the harbor. Use it again to return to the same spot in the apartment. The harbor view keeps the sunset in frame on narrow screens.

Drag or swipe to look around. Scroll or pinch to zoom. Move the pointer or tap the scene to bring the controls back.

| Key | Action |
| --- | --- |
| Arrow keys | Look around |
| + / − | Zoom in or out |
| Home or R | Return to the original view |
| Space | Pause or resume the animation |
| M | Toggle the original soundtrack |
| C | Switch between the apartment and the harbor |
| T | Toggle the automatic tour |
| F | Toggle fullscreen where supported |
| H | Hide or show controls |

## The scene

Three.js draws the apartment, characters and outdoor scenery in real time. The camera can look all the way around, straight up and straight down from a fixed position. The opening view frames the cook, the moon over the rooftops and the dinner table. Narrow displays reveal more of the ceiling and floor.

The original MP4 served as the visual and timing reference. It is excluded from both builds. The viewer plays the extracted soundtrack in `src/kitchen.m4a`. Animation runs independently of audio playback. Two images supply the [printed illustrations](src/prints.webp) and the [distant harbor skyline](src/bay.webp). The [print prompt](art/prints.md) and [skyline prompt](art/bay.md) are included. Both images and the soundtrack are embedded in the offline HTML.

- `src/model.js` builds and batches meshes, ink contours and cel shading. The room uses centimetres.
- `src/surfaces.js` and `src/surfaces.glsl` generate the tiled grain, shade wood, fabric and ceramics, and apply the printed illustrations. The tiles run from 0 to 8 in reading order.
- `src/lighting.js` calculates ambient occlusion, window shadows and the length of sunlit air along each viewing ray when the scene loads. `src/interior.glsl` combines them with local light from the stove, lamps and aquarium.
- `src/lens.js` adds bloom, color grading and fine grain to the finished frame.
- `src/kitchen.js`, `src/props.js` and `src/apartment.js` model the kitchen and the rest of the apartment. `src/garden.js` builds the sunflowers and balcony planters. `src/mobile.js` animates the paper cranes above the hallway.
- `src/curves.js`, `src/cook.js` and `src/cat.js` triangulate hand-authored Bézier paths into articulated cel layers. These characters are designed for the fixed viewing position.
- `src/cast.js` places the characters, saucepan, blue flame and steam. The cooking and cat actions repeat every 15.084 seconds.
- `src/evening.js`, `src/sky.glsl`, `src/atmosphere.js`, `src/glow.js` and `src/aquarium.js` draw the kitchen skyline, wind chime, birds, particles, lamp halos and swimming fish.
- `src/harbor.js` builds the neighborhood below the balcony. Both the apartment and the harbor view share this scene. `src/quays.js` and `src/facade.glsl` draw the waterfront, Ferris wheel and illuminated tower.
- `src/bay.js` projects the distant shore onto the sky and renders a second view from below sea level. `src/water.glsl` samples this reflection as the waves move.
- `src/ferry.js` animates ferries, wakes and sailboats. The train in `src/local.js` crosses the balcony view every 28 seconds.

## Project

Use Node.js 22.20 or a compatible newer release. Run `npm ci` to install the locked dependencies.

| Command | Result |
| --- | --- |
| `npm run dev` | Start the local Vite server |
| `npm run build` | Create the static site in `dist/` and the independent `Afterglow.html` file |
| `npm run preview` | Serve the production build locally |
| `npm test` | Test the standalone build offline in installed Chrome, including touch emulation |

To serve the animation on a website, copy the contents of `dist/` to a static host. The browser can also open the single HTML file without a server.

Use `?city` to open the harbor directly. Try `?city&clean&time=12` for a full view of the bay with the train crossing the foreground.

Other URL settings include `?tour` for a continuous tour and `?clean` to hide the controls. For example, `?yaw=96&pitch=-8&fov=52&time=12&clean` starts at the sunset window as the train passes. Try `?yaw=-92&pitch=34&fov=66&clean` for the paper cranes or `?yaw=-5&pitch=-25&fov=41.51&clean` for the original kitchen framing at 16∶9. All angles are in degrees. The field of view is vertical.
