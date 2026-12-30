# Yodha Kulkarni

**[Open the live website in Chrome](https://ykulk11.github.io/yodha-world/)** · [Download the complete Mac ZIP](https://github.com/ykulk11/yodha-world/raw/refs/heads/main/Yodha-World-Expedition.zip)

Explore my portfolio on foot, by boat or on the back of a sky whale. Choose a painting and enter its world, or jump straight to the portfolio using the navigation at the top.

## Open locally

Unzip the whole folder. On macOS, double-click **Start Yodha.command** with Python 3 installed. The launcher opens a local browser tab and prints its address. Keep the Terminal window open while you explore. Press Control-C to stop the server.

If you cloned the repository or downloaded GitHub’s source archive, the launcher may lack its executable flag. You can always run `python3 serve.py` from this directory. Pass `--no-browser` to print the address without opening a tab. The site uses ES modules and loads terrain through HTTP. Opening index.html directly from Finder will prevent the world from loading.

Use a browser with WebGL 2 and hardware acceleration. No build step, package install, or cloud account is required.

## Mac graphics and motion

The default mode adjusts the resolution of the 3D scene to the window size and sustained frame rate. The interface stays at the display’s native resolution. With Reduce Motion enabled, the arrival flight is skipped.

- Press the **backtick key** (usually below Escape) in the world to show or hide FPS, the slowest frame during the last sample, render resolution and triangle count. You can also append `?fps` to the local address.
- Use `?q=low` for a lighter scene, or `?q=low&fps` to show the meter too. Use `?q=high` to prioritize fine detail on a faster GPU. That mode disables automatic resolution reductions.
- Use small two-finger scrolls on a Mac trackpad to adjust your camera distance. Drag to look around. Opening the island guide pauses the scene.

## Explore

Use the arrows or swipe between four paintings. Tap the open sky to reveal a different constellation on each cover, or draw a trail of stars by dragging. Select the whale to fly over the island in the painting. **W / S** change altitude and **A / D** change speed. Drag to look around and press **E** to land. The mobile joystick controls height and speed.

The main button takes you straight to the island. **Space** or **Escape** skips the arrival flight. The links at the top open the five portfolio rooms directly. Select the YK mark to return to the paintings.

- **WASD** or the arrow keys move. **Shift** runs, **Space** jumps and dragging looks around. Press **E** near a doorway, dock or marker. Touch devices have a joystick and an action button.
- **M** opens the map. **H** takes you to the harbour. **1–5** visit the portfolio buildings and **6** takes you to the mainland dock.
- Open **Islands** to travel instantly, or take the boat. Use **W / S** for throttle and **A / D** to steer. Slow down near a pier and press **E** to dock.

### Three island routes

| Key | Island | Things to try |
| --- | --- | --- |
| 7 | Baratie | Cross the dining room to the aft ladder, read the captain’s charts, shop along Market Quay and climb the lighthouse. |
| 8 | Grand Blue | Walk through the dive club to the tide gate or follow the east pier. Dive to the wreck and swim through a break in the hull to find the pearl grotto. |
| 9 | Heavens Arena | Follow the lanterns through the night market. Take the lift to the training hall, visit the trophy gallery, then take the rear lift to the skywalk and observatory. |

Underwater, hold **Space** to rise or **C** to dive. Touch devices have up and down controls. Swim to a blue marker and use it to surface.

The island map shows your floor, nearby doors and a list of discoveries. Choose **Track** to follow a bearing. The arrow points toward the next lift or marker. Follow the paths around walls. Gold stars mark discoveries and blue arrows connect levels. Press **Escape** or tap the bearing to stop tracking. You can return to the pier or call the whale from the map.

Find all three entries on an island to unlock two whale calves that join your flights over it.

All nine discoveries are saved in this browser on this site. Clearing site data resets the logbook. Running the site at a different address starts a separate logbook.

## Project notes

The source ZIP supplied a built Three.js site. The entry module in `assets/main-D9LP5rMj.js` contains the bundled engine and world integration. The new landing interface is in `index.html`, `assets/coast.css`, `assets/coast.js` and `assets/scenes.js`. Frame timing, display resolution and distant object detail are controlled by `assets/performance.js` and `assets/scene-lod.js`. The cached light placement files in `data/lights-*.bin` correspond to the original five building exteriors. If you edit those models, use `?rebuildLights` to calculate their lighting from the new geometry on load. The character rig and cloth animation are in `assets/traveller.js`. Island positions, terrain, piers and collision setup are in `assets/archipelago.js`. The three buildings live in `baratie.js`, `grand-blue.js` and `heavens.js` with shared geometry in `island-kit.js`.

The interactive map and discovery log are in `assets/journal.js` and `assets/nautical-chart.js`. Flight and the landing page share a procedural whale in `assets/sky-whale.js`. The original portfolio rooms include some unfinished personal and career fields. The instrument serif license is included in `assets/fonts`. See the Island guide for the series credits and ARTWORK.md for artwork details.
