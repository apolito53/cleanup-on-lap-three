// Only the disposable Windows runner should install a copy automatically.
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

assert.equal(process.env.RUNNER_ENVIRONMENT, 'github-hosted');
assert.equal(process.platform, 'win32');
const { installer, dirty } = JSON.parse(readFileSync('desktop/out/manifest.json'));
assert.equal(dirty, false, 'Build changed the checkout');
execFileSync(join('desktop', 'out', installer), ['/S'], { timeout: 240000 });

const exe = join(process.env.LOCALAPPDATA, 'Cleanup on Lap Three', 'cleanup-on-lap-three.exe');
const result = spawnSync(exe, ['--smoke-test'], { timeout: 110000, stdio: 'inherit' });
if (result.error) throw result.error;
assert.equal(result.status, 42, 'Installed game did not reach the in-race pause menu');
console.log('Installed game launched, started and paused a local race.');
