# Cleanup on Lap Three!

Race a rocket-powered shopping cart on seven three-lap circuits and three continuous tours. The store provides the cart. You provide the liability.

## Play online

Open [Cleanup on Lap Three](https://cleanup-on-lap-three.vercel.app/), choose **Race room**, enter a name and click **Create room**. Share the invite from the lobby. Your friends can open it in a browser, pick a name and choose **Join room**. Start when everyone is in. Proximity chat defaults on and uses push-to-talk. Hold **V** or the mic button after allowing microphone access.

## Select a character

Choose **Select a character** on the title screen. Bob the raccoon and Steve the opossum lead the grid, followed by the 15 pets. Pick a portrait, drag the large preview to turn it, or tap the preview to see the full cart. Confirm with **Play as**. Arrow keys move around the grid and Enter confirms. On a gamepad use the D-pad or left stick, A to confirm and B to cancel.

Quick race uses your saved choice. **Split screen** remembers two drivers independently. Friends can pick the same character and keep their own cart colours. In **Race room**, choose before joining or switch in the lobby between races. A character changes your appearance and leaves handling and speed alone.

Open `#characters` to start on the grid, or `#driver-steve` to preview a specific character without changing your saved pick.

## Garage

Choose **Garage** on the title screen, or **Customize** from a character preview, a split-screen seat or a room lobby. Start with one of 18 staff picks, hit **Shuffle**, or build a look piece by piece. All 184 parts are available immediately for every driver.

- **Cart** has baskets, wheels, paint, spoilers and cargo. **Driver** has hats, outfits, face accessories and back pieces. Select a part again to remove it. Drag to turn the model or tap to zoom.
- **Save & equip** remembers your driver and their look on this device. Each split-screen seat has a separate wardrobe. Closing the garage discards uncommitted edits. **Undo** works after a shuffle or reset.
- The heart pins up to nine favorite combinations per seat. Apply them to any driver from **Looks → Favorites**. Tap the camera to download a 1200 × 1200 racing card. The link button on the hosted game copies a look that friends can preview without changing their own saved choices. Open `#garage` to go straight to the garage.
- In the character grid press **X** to customize. In the garage use arrow keys and Enter, the brackets to change categories and Page Up or Page Down to flip pages. Escape goes back. On a gamepad use the D-pad or left stick, A to try, B to cancel, X to shuffle, Y to favorite, bumpers to browse, triggers to change driver, Back to undo and Start to save.

Cosmetics have no effect on speed, steering or collisions. The goose borrows your basket or hat slot until it moves on. Room hosts send validated item IDs once at race start. Older clients and hosts can still race with the original appearances.

## Pick a track

Choose **Change track** on the title screen, then hit **Quick race** or **Split screen**. Your browser remembers the local pick. Use **Change track** on a local receipt to start a race on another course.

- **Wholesale Warfare** takes you through the original supermarket. Honk to scare the forklifts and scrubbers.
- **Freezer Burn** climbs through ice arches under the aurora. Drift while steering to regain grip on the blue patches. Honk at a sliding penguin just before impact and watch it take flight.
- **Pier Pressure** runs along the carnival boardwalk. The crabs are hostile. Hit a giant rubber duck and hold drift in the air to turn the impact into a flip and a landing boost.
- **Bulk Velocity** sends twelve carts through Club 53. Launch over forklifts on the paired ramps, climb to cold storage, then race down past the loading docks to the $1.50 hot dog. Laps take about a minute. Use `#track-warehouse` to select it for one visit.

Under **New circuits**, each race lasts three laps of roughly 27 seconds each.

- **Recess Rush** has swinging seats, kickballs, spinning roundabouts and two rainbow slides. Drive under a seat at the top of its swing. Use `#track-playground`.
- **Picnic Panic** winds past picnic tables and across the duck pond to an autumn grove. Watch for geese and flying discs. Use `#track-park`.
- **Moon Bounce** gives you low-gravity jumps over lunar rovers and little green pilots. Use `#track-moon`.

Under **3-zone tours**, drive the whole route once. Two timing gates divide the race into three legs. The display shows your current zone and progress to the next gate. A tour takes roughly 80 seconds.

- **Triple Play** takes you from soccer to baseball to football. Dodge a different ball on each field. Use `#track-stadium`.
- **Zoo Zoom** visits the savanna, jungle and aquarium. Hit a pufferfish in the tunnel for a bounce. Use `#track-safari`.
- **Sugar Summit** climbs from Lollipop Lawn through Cocoa Canyon to the cake castles of Frosting Heights. Use `#track-candy`.

In multiplayer the host selects a track in the lobby. Between races, choose **Room → Change track** and start again with the same invite. The replay always uses the track you just raced.

## Meet the pets

Choose **Pets** from the title screen. Page through the portraits with the chevrons to meet Gravy, Brisket, Maxwell, Remi, Moose, Mira, Mr. Pepper, Gaara, Theo, Milo, Buddy, Potato, Beavis, Leena and Olive. Drag a portrait or use the arrow keys to turn the cart. Tap or press Enter to switch views. **Race the pets** puts all fifteen pets on your selected track. If you choose a pet, you drive that cart yourself. Bob and Steve get an extra seat. Restarts and rematches keep the field size. Open the game with a pet link such as `#pet-buddy`, `#pet-leena` or `#pet-olive` to start in the gallery with that pet beside you for your first pet race. Online rooms still support up to 12 racers.

Turn on **Costume party** in the gallery to preview the pets in their staff picks. **Race the pets** then dresses every computer-controlled pet while you race in your own outfit. This setting leaves ordinary races and online rooms alone.

The pets drive the first available bot carts in every mode. They use the usual bot decisions and share the same rules for grabs, items and collisions. The race host picks the lineup once, so everyone sees the same drivers through the finish and replay. The race seed rotates the starting order. Regular races start with at least six carts on the original three tracks, eight on new circuits and tours, and twelve at Club 53. Bots skip any pet a player has already picked. A full human grid stays human.

## Windows app

The Windows build packages the same hosted game as the website. Quick race and
split screen work offline once installed. Use a four-character code to join
online rooms alongside browser and phone players. App preferences are local to
the app. [Build a Windows installer](desktop/README.md) when a web revision
is ready for the group.

## Run a local copy

From a checkout, run `npm ci` and `npm run build` first. Open **Cleanup-on-Lap-Three.html** in a browser with WebGL 2. The art, music, game engine and sound effects are all in that file. If the page opens in a file previewer, download it and open the local copy in a browser.

- **Quick race** puts you on the grid with five bots on the original three tracks, seven on new circuits and tours, or eleven at Club 53.
- **Split screen** puts two players in the same race with four bots on the original three tracks, six on new circuits and tours, or ten at Club 53. Use one keyboard or connect controllers. With one controller, the keyboard drives player one and the pad drives player two.
- **Race room** supports 2–12 racers. On one Wi-Fi network, the host extracts this folder and runs `node serve.cjs` with Node.js 20 or newer. Open the printed address, create a room, then copy its invite. See [ROOM.md](ROOM.md) for network help or your own HTTPS host.

## Optional self-hosting for different houses

To use your own temporary link, only the host needs to download the kit or build the game.

1. Extract this kit. Install [Node.js](https://nodejs.org/) 20 or newer and [cloudflared](https://developers.cloudflare.com/cloudflare-one/networks/connectors/cloudflare-tunnel/downloads/). Check that `cloudflared --version` works in a new terminal.
2. In the game folder, run `node serve.cjs --friends`. This starts the game on loopback and requests a temporary, public HTTPS test address from Cloudflare. Nothing opens automatically when you run the regular local host.
3. Open the printed HTTPS address. Give the tunnel a few seconds to connect. Choose **Race room**, enter a name and click **Create room**.
4. Choose **Copy link** in the lobby and send that link to your friends. It includes the four-character code. Each friend opens it, picks a name and selects **Join room**. You can start with two racers.
5. Leave the terminal running until everyone is done. Press **Ctrl+C** to close the tunnel and game host.

Anyone who gets the public test address can reach the game. For an email-restricted test with cloudflared 2026.9.2 or newer, include every permitted address, including your own, after the flag. Replace these examples with the actual addresses.

```sh
node serve.cjs --friends host@example.com friend@example.com
```

Cloudflare handles the tunnel and the email challenge. Game traffic and optional voice travel through the provider and the host. See [Quick Tunnels](https://developers.cloudflare.com/tunnel/get-started/quick-tunnels/) for access controls and limitations. If an existing cloudflared configuration interferes, use the HTTPS reverse proxy path in [ROOM.md](ROOM.md). These temporary links are for playtesting. For persistent hosting, use a server you control.

### Proximity chat and spectating

Proximity chat defaults to on. Allow microphone access when you enter a room, then hold **V** or the on-screen mic during a race. You can turn chat off before joining or anytime in the room. The browser remembers your choice for that host. Nearby voices pan and shift in pitch as carts pass. Muting sound silences both directions. The room menu lets you disable voice and release the mic. Clips exclude voice. Use HTTPS or localhost for the microphone. See [VOICE.md](VOICE.md) for details.

Finish early and the camera follows another human racer. Press **C** or **Next cart** to switch when several friends are still racing. You can talk to other carts near your own at checkout. The camera doesn't move your microphone.

## Drive

The cart accelerates automatically and follows the course. Steer for the inside of bends. The blue arrows boost you and the red ones launch you.

| Action | Player one | Player two | Gamepad |
| --- | --- | --- | --- |
| Steer | A / D | Left / right arrows | Left stick |
| Brake | S | Down arrow | Left trigger |
| Drift | Space | Shift | A |
| Grab | E | K | B |
| Use item | Q | J | X |
| Honk | W | I or up arrow | Y |
| Pause local race | Escape | Escape | Start |

On a touchscreen, tap **Steering** on the title screen or pause during a solo or online race. The browser remembers your choice. Open `#steering` to go straight to the setting.

- **Arrows** (default) — Hold an arrow to turn. Slide between the arrows to change direction. Lift or slide off both to stop steering.
- **Joystick** — Put your left thumb on the pad and drag sideways. Small movements make gentle corrections. Pull farther for a tight turn. Return to where you touched down or lift to stop steering. Brake moves above Drift on the right.

You can hold Drift with your other thumb throughout the turn. The pause menu includes a lighter graphics setting. A room race keeps running while its menu is open.

Hold drift through a turn and release to boost. Drift off a ramp for a flip. Follow another cart closely to gain speed. When the yellow grab prompt appears, reach across and steal their item. They get your old one. You can hold grab to try again as carts come into reach.

Empty your basket before crossing a floating bag. A goose on your helmet is transferable. Wait for the honk prompt, then send it straight back. Honk in the last half-second before a floor cleaner or forklift hits you to make it jump and earn a boost. That trick needs 1.25 seconds to recharge. Take out a tomato display and the whole field gets a clear path on the next lap.

## Save the evidence

At checkout, the store itemizes each cart’s damage. Six staff awards cover the cleanest finish, collisions, thefts, geese, airtime and the biggest repair bill. In multiplayer only humans compete for the awards. An empty category stays off the receipt.

**Security cam** plays a mishap from a second angle at half speed. Local races keep a highlight involving a local player. Race rooms automatically show everyone the same incident. **Replay for all** lets the host run it again. Guests can watch a private repeat. **Save clip** records the replay with its game effects. The download uses WebM or MP4, depending on what the browser can record. If the browser blocks the first download, select **Download clip**. Keep this tab in front through the replay. Starting another race discards the current replay.

## Work on the game

After building, the standalone game and local room host run without installing packages. For source changes, use Node.js 20 or newer and run the following from this directory.

```sh
npm ci
npm run build
npm test
node warehouse-test.mjs
node trip-test.mjs
node server-test.mjs
node friends-test.mjs
node hosted-test.mjs
```

After building, run `node garage-test.mjs` with Playwright and Chromium to check touch, keyboard, gamepad, saved looks, racing cards, shared previews, separate seats and costume party mode. When adding or reordering parts or changing their models, run `node goods.mjs` with Playwright, Chromium and sharp to regenerate the transparent thumbnail sheet, then rebuild. Normal builds use the checked-in sheet.

After building, run `node mobile-test.mjs` with Playwright and Chromium to check both touch steering modes. Add `--trip` to race on Recess Rush. The test compares controls on an emulated phone with the inputs and turn strength observed by a second racer in a local room.

### Vercel

The build writes a hosted client to `dist/index.html` and a separate standalone client and Node host in the project root. Vercel serves the page and runs the WebSocket endpoint in `api/race.js`. Both hosts use `lib/rooms.js`. No tunnel or environment variables are needed for the hosted game.

Rooms are temporary and run in memory in a single region. Connections can land on different workers, so a join retries a missing room up to four times. The function has an 800-second connection limit. Create a new room if the session expires. For a long game night or a busy deployment, use the single-process host described above or add shared room coordination. Test production with `node hosted-test.mjs https://cleanup-on-lap-three.vercel.app` or substitute your deployment URL. This checks host-only course selection and a two-client race with one synthetic audio packet. Add `--tour` for two complete races with replays and a course change in the same room.

### Simulation

The shared simulation in `src/race.js` advances at 60 Hz. Both the room host and the local game use it. Room clients receive 20 updates a second. The renderer interpolates those snapshots and the replay footage. The trip test runs twelve scripted drivers per track and checks gate crossings, jump timing and moving hazards. The warehouse test times all 36 laps in a race with twelve scripted drivers. The server tests include a full race, a new round and a separate 12-player warehouse room. Append `--quick` to skip the real-time finish.

After changing a driver model, run `node portraits.mjs` with Playwright and Chromium to refresh the character portraits, then rebuild.

Run `node study.mjs` to create the isolated driver animation study. Open its output and press 1, 2 or 3 for alternate views. Space pauses it. Step with the arrow keys. The grab starts at 0.25 seconds, the hand reaches full extension at 0.61, the impact begins at 1.62 and the shoes kick up at 2.00 seconds. The planted hand remains on the rail.

The race tests preserve both featured takes. Seed 5 uses an item tap, a grab, a short right drift and a honk. Seed 160 uses a grab, a short left drift and a honk near the first forklift. All other racers use normal bot decisions. The second test checks that the replay keeps both the escape and the mop collision.

The launcher test uses a temporary stand-in for cloudflared on loopback. It never creates a public link. The optional `node character-test.mjs` checks character selection with two isolated Chromium profiles. The optional `node voice-test.mjs` and `node voice-default-test.mjs` checks use Playwright and Chromium with synthetic mics. See [VOICE.md](VOICE.md) for setup.

Three.js, ws, Barlow Condensed and DM Sans license notices are in the licenses directory. The title artwork was generated for this game. The cart, raccoons, goose, store and obstacles are made of procedural 3D geometry. The original score, “Aisle Be Right Back,” and effects use Web Audio.
