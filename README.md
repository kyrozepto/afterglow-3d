# Afterglow

Open **Afterglow.html** in a WebGL 2 browser with H.264 playback. This self-contained version works offline. The scene starts at the kitchen and loops automatically. Sound starts muted.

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

Three.js renders a panorama from a fixed eye point. The camera can look all the way around, straight up and straight down. The kitchen uses the supplied `1797434966975.mp4` as a live video texture. The shader projects it across the front and floor of the environment and blends its perimeter into the illustrations. The reference framing is closest on a 16∶9 screen. Narrow displays reveal more of the ceiling and floor.

The original clip only shows one angle. The rest of the apartment is an imagined extension. The [paintings and prompts](art/prompts.md) were made with the built-in image generator using perspective guides derived from the clip and adjacent faces. The pendulum, fish and swallows are animated meshes. Shaders and particles add steam, bubbles, dust, rippling light and distant windows. There is no camera translation or walk-through mode.

## Project

Use Node.js 22.20 or a compatible newer release. Run `npm ci` to install the locked dependencies.

| Command | Result |
| --- | --- |
| `npm run dev` | Start the local Vite server |
| `npm run build` | Create the static site in `dist/` and the independent `Afterglow.html` file |
| `npm run preview` | Serve the production build locally |
| `npm test` | Test the standalone build offline in installed Chrome, including touch emulation |
| `npm run bake` | Reproject the six source paintings into `public/room/`. Requires FFmpeg for the first frame |

The build uses the finished WebP textures, so baking is only needed after artwork or calibration changes. To serve the animation on a website, copy the contents of `dist/` to a static host. The browser can also open the single HTML file without a server.

Optional URL settings include `?tour` for a continuous tour and `?clean` to hide the controls. For example, `?yaw=90&pitch=-8&fov=62&clean` starts at the sunset window. All angles are in degrees. The field of view is vertical.
