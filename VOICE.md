# Proximity chat

Proximity chat defaults to on in **Race room**. You can switch it off before creating or joining a room. After a successful room entry the game asks for microphone access if needed. Opening an invite, entering an invalid code, playing solo or using split screen never requests your mic. If permission is denied, you can still race. Microphone icons in the roster show who has chat enabled.

During the race, hold **V** or the on-screen mic to talk. Release to stop sending. Nearby voices move from left to right and change pitch as carts pass. At 35 track units the host stops forwarding speech. Losing focus releases the talk button. Opening the in-race menu or muting the game silences voice in both directions.

Use the voice button in the lobby or race menu to turn chat on or off. The setting carries over to rematches. This browser also remembers your choice on the same host when local storage is available. A fresh temporary tunnel address starts with the default. Disabling voice, leaving the room or closing the connection releases the microphone. A browser may display its microphone indicator while voice is enabled even when the talk button is up.

## Connection and privacy

Use the HTTPS invite for friends on separate devices. Local testing also works on localhost. A plain HTTP invite using a Wi-Fi address supports racing but most browsers block microphone access there. Check [ROOM.md](ROOM.md) for hosting options.

The room host relays voice. It can read the audio, as can a TLS proxy or tunnel provider handling the connection. Use a host you trust and keep the invitation within your group. The game keeps voice out of replays and exported clips. It writes no voice files and retains no audio history.

## Development check

The optional browser test uses synthetic microphones and a generated test tone. It needs a development installation of Playwright and Chromium in addition to the normal build tools. After building, run `node voice-test.mjs` for spatial audio and `node voice-default-test.mjs` for room entry and preferences. Set `CHROMIUM_PATH` to select an existing Chromium executable. The test starts its own loopback server and ignores any public hosting configuration.

The check covers two opted-in racers, 48 kHz AudioWorklet capture, a 44.1 kHz compatibility path, 20 ms frame relay, key release, mute, focus loss, late permission grants, disconnect and opt-out. It measures the stereo direction, gain and pitch of a moving 500 Hz source in a browser audio render.
