# Yodha Kulkarni

**[Open the live website in Chrome](https://ykulk11.github.io/yodha-world/)** · [Download the complete Mac ZIP](https://github.com/ykulk11/yodha-world/raw/refs/heads/main/Yodha-World-Expedition.zip)

Start at the snow-covered pier, sail to the other islands or fly with a family of sky whales. To go straight to the writing, choose **Read portfolio** on any painting.

[About](https://ykulk11.github.io/yodha-world/#read/about) · [Experience](https://ykulk11.github.io/yodha-world/#read/experience) · [Writing & projects](https://ykulk11.github.io/yodha-world/#read/writing) · [Music](https://ykulk11.github.io/yodha-world/#read/music) · [Sport & design](https://ykulk11.github.io/yodha-world/#read/sport)

## From the paintings

- Use the left and right arrows or swipe to switch islands. Select a glowing light to visit the place it marks. The four lights on Winter Harbour lead to the great tree, village, sled mountain and About room.
- Choose the whale to take off above the island. Tap the open sky for a constellation or drag a trail of stars.
- The top links open the five portfolio rooms. On phones, open the menu at the top right. The reading view works without WebGL, and each chapter has a link you can copy from the address bar.
- Select the **YK** mark in the world to return to the paintings.

## On the pier

Walk forward to the brass rings on the left and press **E** to fly with the whale and its two calves. A little farther on, the ship is moored on the right. Continue to the warm windows of the harbour office for a guide to the village, mountain, tree, lake and fairground.

| Action | Keyboard and mouse |
| --- | --- |
| Move and look around | WASD or arrow keys, Shift to run, Space to jump, drag to look, scroll to zoom |
| Open a door, read a story or board a ride | E near the prompt |
| Take a postcard | P or the camera beside YK. Add a note or clear **Include frame**, then select **Save PNG**. The image stays on your device. |
| Fly | W and S change altitude, A and D adjust speed, E or Escape lands |
| Sail | W and S control the throttle, A and D steer. Slow down at a pier and press E to dock. |
| Navigate | M opens the map. H returns to the harbour. Keys 1–5 visit the portfolio buildings and 6 takes you to the mainland dock. |
| Skip the arrival flight | Space or Escape |

On touchscreens, use the joystick to move and drag the view to look around. Tap **Use** when a prompt appears. On the whale, move the joystick up or down for altitude and sideways for speed.

## Beyond the harbour

Open **Islands** for direct routes or take the ship. On each island, **Map** shows the current floor, nearby doors and local stories. Gold stars mark stories and blue arrows connect levels. Select **Track** for a bearing to the next door or landmark. Tap the bearing or press Escape to clear it.

| Key | Island | Places to visit |
| --- | --- | --- |
| 7 | Baratie | Read the charts above the restaurant, walk along Market Quay or climb the lighthouse. |
| 8 | Grand Blue | Visit the dive club, swim through the wreck or explore the coral garden. Hold Space to rise and C to dive, or use the depth arrows on touchscreens. Use a blue marker to surface. |
| 9 | Heavens Arena | Walk down Lantern Row, take the lift to the training hall or look out from the sky deck. |

## Open the Mac download

1. Unzip the entire folder and double-click **Start Yodha.command**. The launcher needs Python 3 and opens a local browser tab. All the artwork, fonts and terrain are in the download.
2. Keep Terminal open while exploring. Press **Control-C** there to stop the local server.

You can also run `python3 serve.py` in the extracted folder. Add `--no-browser` to print the address without opening a tab. The browser needs the local HTTP server to load the 3D modules and terrain. No build or package installation is necessary to run the site.

## Graphics and motion

Use WebGL 2 and hardware acceleration for the 3D world. The default mode adjusts render resolution to the display and frame rate. The paintings and interface stay sharp. The system Reduce Motion preference skips the arrival flight. Opening a map of an island, the guide or the postcard camera pauses the world.

- Append `?q=low` to the address for lighter graphics. Use `?q=high` on a faster GPU to prioritize detail and disable adaptive resolution.
- Press the **backtick** key in the world or add `?fps` to show the graphics diagnostics. For both options use `?q=low&fps`.

## Editing and packaging

- Change the portfolio text in [assets/portfolio.js](assets/portfolio.js). The walkable rooms and [reading view](assets/reader.js) share it.
- The [harbour](assets/harbour.js), [painting lights](assets/landmarks.js), [whales](assets/sky-whale.js) and [postcard camera](assets/postcards.js) are separate modules. The bundled Three.js engine and world integration are in [assets/main-D9LP5rMj.js](assets/main-D9LP5rMj.js).
- [assets/archipelago.js](assets/archipelago.js) defines island positions and landing points. [assets/journal.js](assets/journal.js) and [assets/nautical-chart.js](assets/nautical-chart.js) handle stories and directions.
- [assets/performance.js](assets/performance.js) and [assets/scene-lod.js](assets/scene-lod.js) manage graphics quality. After changing exterior geometry, use `?rebuildLights` to bypass the cached light positions in `data/lights-*.bin`.
- Run `python3 tools/package.py` after editing the site. Use `python3 tools/package.py --check` to verify the ZIP matches the site and includes an executable launcher.

See [ARTWORK.md](ARTWORK.md) for the paintings and island references. The Instrument Serif license is in [assets/fonts](assets/fonts/Instrument-Serif-LICENSE.txt).
