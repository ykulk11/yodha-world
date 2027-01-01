# Yodha Kulkarni

## [🚀 Launch the new space version](https://ykulk11.github.io/yodha-world/?v=adaf313)

<https://ykulk11.github.io/yodha-world/?v=adaf313>

Pick an island and press **Launch**. The rocket dives through the clouds, skims the water and unfolds into a sailing ship. To go straight to the writing, choose **Read portfolio**.

[Download the complete Mac ZIP](https://github.com/ykulk11/yodha-world/raw/refs/heads/main/Yodha-World-Expedition.zip)

[About](https://ykulk11.github.io/yodha-world/#read/about) · [Experience](https://ykulk11.github.io/yodha-world/#read/experience) · [Writing & projects](https://ykulk11.github.io/yodha-world/#read/writing) · [Music](https://ykulk11.github.io/yodha-world/#read/music) · [Sport & design](https://ykulk11.github.io/yodha-world/#read/sport)

## From orbit

- Drag the rocket to turn it. Click or tap it to open the twin sails, then again to fold them away.
- Choose a destination with the lights on the planet, the arrows, or a swipe. **Launch** takes you to that island. **Space**, **Escape** or **Skip flight** takes you straight to the helm.
- Choose **Sail out** to turn away from the pier. You can take over with the movement keys or the joystick at any time. Watch for dolphins off Winter Harbour.
- Choose **Dock** to step ashore. The **YK** mark takes you back to the start.
- **Shore view** opens the four original paintings. Choose a light on a painting to visit a landmark, select the whale for a flight, or draw a constellation in the sky.
- The top links open the five portfolio rooms. On phones, open the menu at the top right. Each chapter of the reading view has a link you can copy and works without WebGL.

## Winter Harbour

Walk under the two holographic koi and follow the lights toward the floating planet. Its five moons light up as you explore. At the **Star atlas**, a paper crane marks the centre of five paths. Each leads to a portfolio room. Enter all five in the same tab, then return to the crane and press **E** or tap **Use** to fly over the city. With reduced motion, the crane lights up in place.

Turn left at the koi for the **Sky rail**. Board at the station for a 20-second loop above the rooftops, or step off early with **E**. The **Islands** menu also takes you directly to the station, the atlas, the frozen lake and the fairground. The brass rings on the pier call a sky whale and its two calves.

From **Islands**, choose **Hover carousel**, **Sky wheel** or **Harbour tram** to go straight to a boarding point. Press **E** or tap **Use** to board and again to get off.

- **Ice skating** starts at the frozen lake. Push with W, carve with A and D, brake with S, sprint with Shift and press Space to spin. Glide over all six lights to illuminate the rink.
- **Sled mountain** starts at the lift. Steer with A and D, tuck with W, brake with S and restart with R. Aim for the orange ramps on the right, then the left. Press E or Escape to leave either sport.
- On phones, steer with the joystick. Push up to accelerate and pull back to brake. Tap **Spin** on the ice or **Restart** on the slope.

### People to meet

Nine original residents move and act independently in the browser. Use E or **Use** when their names appear. Tala and Ivo release glowing moths along the promenade. Zia and Omar spar in the dojo. At Baratie, Mina takes reservations, Bram serves dessert and Sol flips crêpes. Naya and Eli lead walks to the dive sites at Grand Blue.

| Action | Keyboard and mouse |
| --- | --- |
| Move and look around | WASD or arrow keys, Shift to run, Space to jump, drag to look, scroll to zoom |
| Open a door, read a story or board a ride | E near the prompt |
| Take a postcard | P or the camera beside YK. Add a note or clear **Include frame**, then select **Save PNG**. The image stays on your device. |
| Fly | W and S change altitude, A and D adjust speed, E or Escape lands |
| Sail | Space to sail out on arrival, W and S for throttle, A and D to steer, Shift to boost. Slow down at a pier and press E to dock. |
| Navigate | M opens the map. H returns to the harbour. Keys 1–5 visit the portfolio buildings and 6 takes you to the mainland dock. |
| Skip the arrival flight | Space or Escape |

On touchscreens, use the joystick to move and drag the view to look around. Tap **Use** when a prompt appears. On the whale, move the joystick up or down for altitude and sideways for speed.

## Beyond the harbour

Open **Islands** for direct routes or take the ship. On each island, **Map** shows the current floor, nearby doors and local stories. Gold stars mark stories and blue arrows connect levels. Select **Track** for a bearing to the next door or landmark. Tap the bearing or press Escape to clear it.

| Key | Island | Places to visit |
| --- | --- | --- |
| 7 | Baratie | Visit the Grand Salon, take the stairs to the gallery and chart room, or walk along Market Quay to the lighthouse. |
| 8 | Grand Blue | Explore the aquarium and rescue lookout, swim through the wreck or visit the coral garden. Hold Space to rise and C to dive, or use the depth arrows on touchscreens. Use a blue marker to surface. |
| 9 | Heavens Arena | Take the lift to the training hall on 200F or the express lift to the Sky Deck on 251F. Press Space or Escape to skip the ride. At the telescope, press T or use the story prompt and select **Look through telescope**. Drag to aim, use the slider to zoom and choose **Back to deck** to return. |

## Open the Mac download

1. Unzip the entire folder and double-click **Start Yodha.command**. The launcher needs Python 3 and opens a local browser tab. All the artwork, fonts and terrain are in the download.
2. Keep Terminal open while exploring. Press **Control-C** there to stop the local server.

You can also run `python3 serve.py` in the extracted folder. Add `--no-browser` to print the address without opening a tab. The browser needs the local HTTP server to load the 3D modules and terrain. No build or package installation is necessary to run the site.

## Graphics and motion

Use WebGL 2 and hardware acceleration for the 3D world. Sound starts off. Turn it on before launch to hear the engines, wind and splashdown. The pause button in orbit stops the idle animation and skips the flight, as does the system Reduce Motion preference. The island map, guide and postcard camera pause the world.

- Under **Display & sound** in the guide, choose **Light**, **Auto** or **Sharp**. Auto adjusts the 3D resolution to the display and frame rate. Text and paintings stay at native resolution.
- Append `?q=low` to the address for lighter graphics. Use `?q=high` on a faster GPU to prioritize detail and disable adaptive resolution.
- Press the **backtick** key in the world or add `?fps` to show the graphics diagnostics. For both options use `?q=low&fps`.

## Editing and packaging

- Change the portfolio text in [assets/portfolio.js](assets/portfolio.js). The walkable rooms and [reading view](assets/reader.js) share it.
- The [orbital view](assets/orbit.js) and [flight](assets/launch.js) share [Peregrine](assets/peregrine.js), the same model used for sailing. [Winter Harbour](assets/winter-harbour.js) connects the [city](assets/winter-city.js), [atlas](assets/winter-atlas.js) and [rail](assets/sky-rail.js). The Three.js engine and world integration are in [assets/main-D9LP5rMj.js](assets/main-D9LP5rMj.js).
- [assets/archipelago.js](assets/archipelago.js) defines island positions and landing points. [assets/journal.js](assets/journal.js) and [assets/nautical-chart.js](assets/nautical-chart.js) handle stories and directions.
- [assets/performance.js](assets/performance.js) and [assets/scene-lod.js](assets/scene-lod.js) manage graphics quality. After changing exterior geometry, use `?rebuildLights` to bypass the cached light positions in `data/lights-*.bin`.
- Run `python3 tools/package.py` after editing the site. Use `python3 tools/package.py --check` to verify the ZIP matches the site and includes an executable launcher.

## Browser checks

With the local server running and Playwright available to Node, run these from the project folder. Replace the address if the launcher printed a different port.

```sh
node tools/voyage-regression.cjs http://127.0.0.1:8042/ chrome
node tools/harbour-regression.cjs http://127.0.0.1:8042/ chrome
node tools/rides-regression.cjs http://127.0.0.1:8042/ chrome
node tools/residents-regression.cjs http://127.0.0.1:8042/ chrome
node tools/skydeck-regression.cjs http://127.0.0.1:8042/ chrome
```

Replace `chrome` with `webkit phone` for the touch layout, or `chromium` for bundled Chromium. Set `PREVIEW_DIR` to save screenshots. The tests use the site's `?debug` clock to inspect the ship, rides, lifts and rendered water at repeatable points.

See [ARTWORK.md](ARTWORK.md) for the paintings and island references. The Instrument Serif license is in [assets/fonts](assets/fonts/Instrument-Serif-LICENSE.txt).
