// Bump only when a client and room server can no longer race together.
// This protocol is independent of release numbers and the track feature flag.
export const ROOM_PROTOCOL = 1;
export const APP_ORIGIN = 'https://tauri.localhost';
export const PUBLIC_ORIGIN = 'https://cleanup-on-lap-three.vercel.app';

// The installed game runs the exact hosted page from local storage. Preview
// deployments and self-hosted games must still use their own room servers.
export function hostedOrigin(origin) {
  return origin === APP_ORIGIN ? PUBLIC_ORIGIN : origin;
}

export function roomEndpoint(origin, hosted) {
  const base = hosted ? hostedOrigin(origin) : origin;
  return base.replace(/^http/, 'ws') + (hosted ? '/api/race' : '/race');
}
