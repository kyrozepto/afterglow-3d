# Afterglow

Open **Afterglow.html** in a WebGL 2 browser. This self-contained version works offline. You start facing the kitchen in first person. Music is on by default. If the browser blocks audible autoplay, the first movement, tap or keypress starts the soundtrack. Press **M** to mute it.

The cook and the cat share a 96-second routine. Watch the cook lift noodles, step away to fetch scallions and return to season the pot. The cat stretches, washes a paw and bats a ball of yarn before coming over for a scratch. The soundtrack loops independently. The pot simmers, slippers pad across the floor and the cat's bell rings in time with the animation. Each sound comes from its place in the room, so the stove grows louder as you approach.

Press **C** or tap the skyline icon to look out over the harbor. Use it again to return to the same spot in the apartment. The harbor view keeps the sunset in frame on narrow screens.

Drag or swipe to look around. Scroll or pinch to zoom. Move the pointer or tap the scene to bring the controls back.

Use **WASD** to walk. Drag to turn, or double-click the scene to capture the mouse and press **Escape** to release it. On touchscreens, use the left thumbstick to move while swiping elsewhere to look around. Press **V** or tap the walking figure to switch between walking and the fixed panorama.

The camera rises and sways with your footsteps and settles when you stop. The system setting for reduced motion turns off this movement. You can still walk while the animation is paused.

Click or tap a subject to focus on it. Pan or zoom to resume center autofocus. Try focusing on the balcony flowers, then on the Ferris wheel. Press **Space** to freeze the scene while you adjust the lens.

The aperture icon opens **Lens effects**. Adjust depth of field, chromatic aberration, bloom, vignette and film grain. **L** switches all five effects off or back on without changing the sliders. **Reset** restores the defaults and autofocus. The same panel sets the volume of the music and the room sounds. Adjustments last until the page reloads.

| Key | Action |
| --- | --- |
| Arrow keys | Look around |
| V | Enter or leave first-person mode |
| W / S | Walk forward or backward |
| A / D | Step left or right |
| + / − | Zoom in or out |
| Home or R | Return to the original view |
| Space | Pause or resume the animation |
| M | Toggle the music and room sounds |
| C | Switch between the apartment and the harbor |
| L | Toggle lens effects |
| Escape | Release the mouse or close the lens settings |
| T | Toggle the automatic tour |
| F | Toggle fullscreen where supported |
| H | Hide or show controls |

## The scene

Three.js draws the apartment, characters and outdoor scenery in real time. The opening view frames the cook, the waterfront beyond the kitchen and the dinner table. In walk mode the camera moves through the apartment and hallway at an eye height of 164 cm. Narrow displays reveal more of the ceiling and floor.

The original MP4 served as the visual and timing reference. It is excluded from both builds. The viewer plays the soundtrack in `src/kitchen.mp3`. Animation runs independently of audio playback. Two images supply the [printed illustrations](src/prints.webp) and the [distant harbor skyline](src/bay.webp). The [print prompt](art/prints.md) and [skyline prompt](art/bay.md) are included. Both images and the soundtrack are embedded in the offline HTML.

- `src/model.js` builds and batches meshes, ink contours and cel shading. The room uses centimetres.
- `src/walk.js` moves the viewer, handles collisions and sets the camera sway from the distance traveled. The cook has space to work between the stove and sink.
- `src/surfaces.js` and `src/surfaces.glsl` generate the tiled grain, shade wood, fabric and ceramics, and apply the printed illustrations. The tiles run from 0 to 8 in reading order.
- `src/lighting.js` calculates ambient occlusion, window shadows and the length of sunlit air along each viewing ray when the scene loads. `src/interior.glsl` combines them with local light from the stove, lamps and aquarium.
- `src/effects.js` connects the lens controls to the rendering passes in `src/lens.js`. The scene keeps its base color grade with the effects off.
- `src/focus.glsl` uses the depth buffer to meter focus. `src/bokeh.glsl` gathers defocused highlights at half resolution. `src/lens.glsl` combines the sharp and blurred images with radial color separation, bloom, vignette and grain.
- `src/kitchen.js`, `src/props.js` and `src/apartment.js` model the kitchen and the rest of the apartment. `src/garden.js` builds the sunflowers and balcony planters. `src/mobile.js` animates the paper cranes above the hallway.
- `src/cast.js` coordinates both characters in room coordinates alongside the saucepan, flame and steam. `src/figure.js` builds shaped meshes, deforms limbs, solves joints and shades the characters.
- `src/cook.js`, `src/portrait.js` and `src/outfit.js` build and pose the cook. `src/steps.js` plans each footfall, the heel and toe roll, weight shifts, shoulder movement and gaze. `src/recipe.js` drives the chopsticks, noodles and garnish bowl.
- `src/cat.js` and `src/kitten.js` build the cat and animate its spine, legs, face, ears and tail. `src/prowl.js` uses distance along curved routes to time the four paws and hold each footprint in place until liftoff.
- `src/ambience.js` synthesizes the room sounds with Web Audio when sound first starts. `cues` lists the sounds tied to the cast's routine. Slipper and bell times come from the planned footfalls.
- `src/evening.js`, `src/atmosphere.js`, `src/glow.js` and `src/aquarium.js` draw the nearby rooftops, wind chime, birds, particles, lamp halos and swimming fish.
- `src/harbor.js` builds the neighborhood below the balcony. Both the apartment and the harbor view share this scene. `src/quays.js` and `src/facade.glsl` draw the canal, waterfront, Ferris wheel and illuminated tower.
- `src/bay.js` projects one sunset panorama across both windows. The water begins beyond the apartment. `src/water.glsl` ripples the reflections of the kitchen canal and the moving harbor traffic.
- `src/ferry.js` animates ferries, wakes and sailboats. The train in `src/local.js` crosses the balcony view every 28 seconds.

## Project

Use Node.js 22.20 or a compatible newer release. Run `npm ci` to install the locked dependencies.

| Command | Result |
| --- | --- |
| `npm run dev` | Start the local Vite server |
| `npm run build` | Create the static site in `dist/` and the independent `Afterglow.html` file |
| `npm run preview` | Serve the production build locally |
| `npm test` | Sample a full character loop at 24 fps and test the standalone build offline in Chrome, including touch emulation |

To serve the animation on a website, copy the contents of `dist/` to a static host. The browser can also open the single HTML file without a server.

Try `?panorama&yaw=-2.45&pitch=-25&fov=48&time=17&clean` to see the walk to the counter. Use `time=62` to start with the cat at the cook’s feet or `time=71` for the wave.

Use `?city` to open the harbor directly. Try `?city&clean&time=12` for a full view of the bay with the train crossing the foreground. Use `?fx=0` or append `&fx=0` to start with lens effects off.

Use `?panorama` to open the fixed view or `?yaw=59&pitch=-7&fov=67&clean` on a wide screen to see both windows together.

Other URL settings include `?tour` for a continuous tour and `?clean` to hide the controls. For example, `?yaw=96&pitch=-8&fov=52&time=12&clean` starts at the sunset window as the train passes. Try `?yaw=-92&pitch=34&fov=66&clean` for the paper cranes or `?yaw=-5&pitch=-25&fov=41.51&clean` for the original kitchen framing at 16∶9. All angles are in degrees. The field of view is vertical.
