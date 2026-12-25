# Windows releases

Keep developing in the browser. The web deploy and the Windows installer use
the same `dist/index.html` from `npm run build`. Tauri embeds it in a small Rust
shell that runs in WebView2. There is no second copy of the race simulation,
renderer, audio, controls or art. The standalone HTML and LAN server still
build normally. Browser-only work needs no Rust or desktop dependencies.

## Make a build for friends

1. Pick a tested revision on `main`. Check that its room server is live, especially
   for the first desktop build or after a room protocol change.
2. Choose **Actions → Windows game → Run workflow**, select the revision and
   enter a higher three-part version such as `1.3.0`. Leaving it blank uses the
   root package version. Pushing a tag such as `desktop-v1.3.0` on that same
   commit is an alternative trigger. The tag sets the installer version.
3. Download the run's **Cleanup-Windows-x64** artifact. It contains the installer,
   SHA256SUMS and a manifest with the source commit, hosted HTML digest, room
   protocol and installer digest. Keep the artifact for releases you distribute.
   The workflow has read-only repository access and never publishes a release.
4. Try the installer on a clean machine and over the previous version. Check
   saved picks, offline solo and split screen, controller, fullscreen, microphone
   permission and a browser friend joining via Copy link. Share the installer
   once it passes. These builds are unsigned. Install a newer build to update.

The Windows job runs for desktop-related pull requests, manual builds and
desktop tags. Routine web pushes do not package a release. It builds and tests
the hosted page, makes one installer, installs it on the disposable runner and
starts a race in the actual app. The runner passes `--smoke-test` to start
and pause a quick race in WebView2. Only a confirmed pause exits with code
42. This uses the shipping executable without opening a debug port. Manual
and tagged builds also simulate two complete online races on loopback.
No test races are created in production.

## Build locally on Windows x64

Use Git, Node 24, [Rust with the MSVC toolchain and Visual Studio C++ build
tools](https://v2.tauri.app/start/prerequisites/), Edge and WebView2. The first
two commands install the locked dependencies. Repeat them after lockfile changes.

```sh
npm ci
npm run desktop:setup
npm run desktop -- 1.3.0
```

Repeat only the last command for another build. It regenerates the app icon
from the page favicon, checks the game and room clients and replaces
`desktop/out/` with the fresh package. Save previous output elsewhere first.
`npm run desktop:check` runs the browser and room checks without compiling Rust.
On other platforms set `CHROMIUM_PATH` to a Chromium executable for these checks.
The game installs per user. If WebView2 is absent, setup needs internet to
install it. The installer contains no Node runtime or local room server.

## Keep cross-play working

The Windows window uses `https://tauri.localhost` for its bundled assets. Only
that exact extra origin may open production rooms. Preview hosts and LAN play
keep their own endpoints. An app invite always opens on the public website.
If that domain changes, update `src/endpoints.js`, the desktop CSP and tests.

Keep compatible changes on the same `ROOM_PROTOCOL`. For a breaking change
(such as incompatible snapshots, track IDs, or inputs), bump it in
`src/endpoints.js`, deploy the server and website together, then cut a new app.
A mismatched client gets an update prompt before entering a room. Legacy clients
without a protocol field count as protocol 1. The existing track feature flag
has a separate purpose. To check an already deployed server, run
`node hosted-test.mjs https://cleanup-on-lap-three.vercel.app --desktop`.
