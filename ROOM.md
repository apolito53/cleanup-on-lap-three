# Cleanup on Lap Three! · Race rooms

For two players sharing a keyboard, open **Cleanup-on-Lap-Three.html** and pick **Split screen**. No server is needed.

For a temporary link that works over the internet, see the `--friends` instructions in [README.md](README.md). The default host runs on your network without starting a tunnel.

## Play on separate devices

1. Put all devices on the same trusted local network. Only the host computer needs Node.js 20 or newer.
2. Extract the game folder. Keep **serve.cjs** beside **Cleanup-on-Lap-Three.html**. In a terminal in that folder, run `node serve.cjs`. The bundled host needs no package install.
3. On that computer, open the address printed under **On this computer**. Choose **Race room**, enter a name, and create the room.
4. Give friends the **On your local network** address and four-character code. They open the address in their browser, choose **Race room**, and join with the code. Each browser controls one cart.
5. The room creator starts the race once at least two people are present. Bots fill the grid to twelve on **Bulk Velocity**, eight on new circuits and tours, and six on the three original courses. All ten courses support up to twelve people. The server picks a different pet for each open seat so all clients see the same lineup.
6. Keep the terminal open through rematches. Press **Ctrl+C** in the terminal to shut down the server and close its rooms.

The address belongs to the server computer. The code picks one race on that server. A friend who opens a downloaded HTML file or uses `localhost` on their own phone will miss your room.

The host can use **Change track** in the lobby. After the finish, open **Room** to change the track before the next start. Everyone keeps the same invite. If a friend still has an older build without the selected course, have them update or refresh and rejoin before switching.

## Share the chaos

The host simulates everyone together at 60 ticks per second and sends 20 snapshots per second. At the finish, everyone gets the same security-camera highlight. The room creator can replay it for the group. Friends joining between races can play the next race.

Proximity chat defaults to on. Allow the microphone when you enter a room. Hold **V** or the on-screen mic to talk to nearby racers. To play without voice, switch it off before joining or in the room. Your browser remembers this choice for that host. The room server relays live audio only during a race, including its starting countdown. Carts more than 35 track units apart fall out of earshot. Audio stays out of highlights and the server never archives it. Voice remains enabled for rematches until you turn it off or leave the room.

Browsers generally require HTTPS or localhost to enable the microphone. Friends opening a plain HTTP address on another device can race without voice. Use an HTTPS link for voice across devices.

## Host bandwidth

The host negotiates WebSocket compression for game snapshots and security-camera highlights. Browsers that skip negotiation can still race. Voice and lobby messages leave the host uncompressed.

A local test of 40 snapshots sent to a 12-player grid averaged 10.6 kB per snapshot before compression and 2.1 kB after. At 20 updates per second that sample works out to about 4.1 Mbit/s of game-state upload for 12 compressed connections. Actual usage varies during the race. Allow extra capacity for loading the game, the finish replay, and network overhead. Each active speaker adds about 0.26 Mbit/s per nearby listener, so a crowded start is a good time to keep push-to-talk brief.

## If a cart disappears

- Someone who leaves mid-race hands their cart to a bot. They can rejoin between races. If the room creator leaves, the first remaining member gets the start button at the next lobby. Shutting down the server computer ends every room.
- If the page fails to load on a second device, check that both devices can reach each other. Guest Wi-Fi often isolates devices. If the host has multiple addresses, pick the one on the group's network. Restart the host after changing networks.
- If port 8053 is already busy, set another free port. In PowerShell run `$env:PORT=8054` before `node serve.cjs`. In a macOS or Linux shell run `PORT=8054 node serve.cjs`.

The default server uses local HTTP and WebSockets. Treat room codes as invitations on a trusted network. Names, room membership, and race state stay in memory and disappear when the room empties.

## Optional private HTTPS hosting

Use this path if you already run an HTTPS reverse proxy. Set the exact browser-facing origin and start one host process. For example, on Linux or macOS, replace the example domain with yours.

```sh
PUBLIC_ORIGIN=https://race.example.com node serve.cjs
```

The host then listens on `127.0.0.1:8053`. Use `PORT` to change the port or `BIND_ADDRESS` for a different private bind address. The server uses `PUBLIC_ORIGIN` in invite links and checks the exact host and WebSocket origin. The setting takes an HTTPS origin with an optional port, without a path, query or credentials.

- Terminate TLS at the proxy. Preserve the browser's Host and Origin headers. Forward the entire site, including WebSocket upgrades at `/race`, to the private HTTP upstream. Set the proxy's idle timeout above 30 seconds. A GET of `/healthz` with the correct Host returns 204.
- Restrict access at the proxy or through the group's VPN. A four-character room code selects a room and provides no account authentication. Keep the raw HTTP port private.
- Use one running instance. All race state lives in that process, so restarting or rotating instances ends active rooms.

With Docker, build from the directory containing the finished game and bundled host. Keep the published port on loopback for the proxy.

```sh
docker build -t cleanup-race .
docker run --rm --read-only -p 127.0.0.1:8053:8053 -e PUBLIC_ORIGIN=https://race.example.com cleanup-race
```

## Test a source build

After installing the source dependencies and building, run `node server-test.mjs --quick` to check HTTP access, simulated proxy headers, voice permissions with synthetic audio, room rules, shared input, disconnections and two simultaneous rooms, including a twelve-player grid. Add `--bandwidth` to the quick command to compare compressed and plain WebSocket frames from the same 12-player race. Omit `--quick` to check bandwidth, proximity, shared highlights, group replay and rematches in real time. The test starts its own processes on free ports and stops them afterward.
