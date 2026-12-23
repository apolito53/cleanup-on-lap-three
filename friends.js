// Only invoked by an explicit --friends launch. The room server is already
// bound to its own ephemeral loopback port before a tunnel can point at it.
import { spawn } from 'node:child_process';
export function startTunnel(port, setOrigin) {
  const params = process.argv.slice(2).filter((x) => x !== '--friends');
  if (params.some((x) => !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(x))) {
    console.error(
      'Use node serve.cjs --friends followed by optional allowed email addresses, including your own.',
    );
    process.exit(1);
  }
  const address = 'http://127.0.0.1:' + port;
  console.log('Opening a temporary Cloudflare test link to this game. Press Ctrl+C to stop.');
  console.log(
    params.length
      ? 'Email access list requested. Remember to include yourself.'
      : 'Anyone with the link can reach this game. Only share it with your crew.',
  );
  const child = spawn(
    'cloudflared',
    ['tunnel', '--url', address, ...params.flatMap((x) => ['--allowed-mail', x])],
    { stdio: ['ignore', 'pipe', 'pipe'], windowsHide: true },
  );
  let ready = false,
    ending = false;
  const timer = setTimeout(() => {
    console.error(
      'No Quick Tunnel link after 45 seconds. Check the connection and cloudflared configuration.',
    );
    stop(1);
  }, 45000);
  function stop(code = 0) {
    if (ending) return;
    ending = true;
    clearTimeout(timer);
    if (child.pid && child.exitCode === null && !child.signalCode) {
      child.kill('SIGTERM');
      setTimeout(() => {
        child.kill('SIGKILL');
        process.exit(code);
      }, 2500).unref();
      child.once('close', () => process.exit(code));
    } else process.exit(code);
  }
  process.on('SIGINT', () => stop());
  process.on('SIGTERM', () => stop());
  process.on('exit', () => {
    if (child.pid && child.exitCode === null && !child.signalCode) child.kill();
  });
  child.on('error', (e) => {
    console.error(
      e.code === 'ENOENT'
        ? 'Install cloudflared on this host and add it to PATH. See README.md.'
        : e.message,
    );
    stop(1);
  });
  child.on('close', (code) => {
    if (!ending) {
      console.error('The tunnel closed. Start again for a new address.');
      process.exit(code || 1);
    }
  });
  for (const stream of [child.stderr, child.stdout]) {
    let buffer = '';
    stream.setEncoding('utf8');
    stream.on('data', (data) => {
      buffer += data;
      let lines = buffer.split(/[\r\n]/);
      buffer = lines.pop().slice(-2048);
      for (const line of lines) {
        if (/\b(ERR|ERROR|error|failed|Incorrect Usage|flag provided but not defined)\b/.test(line))
          console.error(line);
        if (ready) continue;
        const match = line.match(/https:\/\/[a-z0-9-]+\.trycloudflare\.com(?=\/|\s|\||$)/);
        if (!match || match[0] === 'https://api.trycloudflare.com') continue;
        ready = true;
        clearTimeout(timer);
        setOrigin(match[0]);
        console.log('\nOpen ' + match[0] + '/   (allow a few seconds for the tunnel to connect)');
        console.log(
          'Choose Race room > Create room > Copy link. Send that link to the other racers.\nKeep this window open through the race.\n',
        );
      }
    });
  }
}
