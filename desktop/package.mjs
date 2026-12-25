// npm run desktop -- [X.Y.Z]. Keep the Windows tools out of browser installs.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { copyFileSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { ROOM_PROTOCOL, PUBLIC_ORIGIN } from '../src/endpoints.js';

const root = fileURLToPath(new URL('../', import.meta.url));
process.chdir(root);
const read = (file) => readFileSync(file, 'utf8');
const sha256 = (file) => createHash('sha256').update(readFileSync(file)).digest('hex');
const git = (...args) => execFileSync('git', args, { encoding: 'utf8' }).trim();
const pkg = JSON.parse(read('package.json'));
const tag = process.env.GITHUB_REF_TYPE === 'tag' ? process.env.GITHUB_REF_NAME : '';
const version = tag ? tag.replace(/^desktop-v/, '') :
  process.argv[2] || process.env.DESKTOP_VERSION || pkg.version;
assert.ok(/^(0|[1-9]\d{0,4})(\.(0|[1-9]\d{0,4})){2}$/.test(version) &&
  version.split('.').every((n) => Number(n) <= 65535) &&
  (!tag || tag === 'desktop-v' + version), 'Expected a Windows version X.Y.Z or tag desktop-vX.Y.Z');

const target = process.platform === 'win32' ? 'x86_64-pc-windows-msvc' : 'x86_64-pc-windows-gnu';
const bundle = 'desktop/src-tauri/target/' + target + '/release/bundle/nsis';
const out = 'desktop/out';
const client = 'dist/index.html';
const config = JSON.parse(read('desktop/src-tauri/tauri.conf.json'));
assert.deepEqual(config.build.frontendDist, ['../../' + client]);
const cli = 'node_modules/@tauri-apps/cli/tauri.js';
function tauri(...args) {
  execFileSync(process.execPath, [cli, ...args], { cwd: 'desktop', stdio: 'inherit' });
}

// Always rebuild, then package the very page that passed the offline and room tests.
rmSync(out, { recursive: true, force: true });
execFileSync(process.execPath, [process.env.npm_execpath, 'run', 'desktop:check'], { stdio: 'inherit' });
const clientSha256 = sha256(client);
const icons = 'src-tauri/icons';
const favicon = read(client).match(/data:image\/svg\+xml,([^"]+)/)[1];
mkdirSync('desktop/' + icons, { recursive: true });
writeFileSync('desktop/' + icons + '/cart.svg', decodeURIComponent(favicon));
tauri('icon', icons + '/cart.svg', '--output', icons);
rmSync(bundle, { recursive: true, force: true });
tauri('build', '--ci', '--target', target, '--config', JSON.stringify({ version }), '--', '--locked');
assert.equal(sha256(client), clientSha256, 'Browser bundle changed during packaging');
const installers = readdirSync(bundle).filter((file) => file.endsWith('-setup.exe'));
assert.equal(installers.length, 1, 'Expected one fresh NSIS installer');
const installer = 'Cleanup-on-Lap-Three-v' + version + '-windows-x64-setup.exe';
const manifest = {
  version, target, source: git('rev-parse', 'HEAD'),
  dirty: Boolean(git('status', '--porcelain')), clientSha256,
  roomProtocol: ROOM_PROTOCOL, online: PUBLIC_ORIGIN,
  installer, installerSha256: sha256(bundle + '/' + installers[0]),
};
mkdirSync(out, { recursive: true });
copyFileSync(bundle + '/' + installers[0], out + '/' + installer);
writeFileSync(out + '/manifest.json', JSON.stringify(manifest, null, 2) + '\n');
writeFileSync(out + '/SHA256SUMS', manifest.installerSha256 + '  ' + installer + '\n');
console.log('Built ' + out + '/' + installer);
