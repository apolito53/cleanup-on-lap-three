import fs from 'node:fs';
import { build } from 'esbuild';
const server = await build({
  entryPoints: ['server.js'],
  bundle: true,
  platform: 'node',
  format: 'cjs',
  minify: true,
  write: false,
  legalComments: 'inline',
  target: 'node18',
});
const host = server.outputFiles[0].contents;
fs.writeFileSync('serve.cjs', host);
const js = fs.readFileSync('src/main.js', 'utf8');
const notices = fs
  .readdirSync('licenses')
  .map((f) => fs.readFileSync('licenses/' + f, 'utf8'))
  .join('\n')
  .replaceAll('--', '- -');

// Omit the embedded host download from the production client.
async function buildClient(file, hosted) {
  const client = await build({
    stdin: { contents: js, resolveDir: 'src' },
    bundle: true,
    define: { __HOSTED__: JSON.stringify(hosted) },
    format: 'iife',
    target: 'es2022',
    minify: true,
    legalComments: 'inline',
    write: false,
  });
  const code = client.outputFiles[0].text
    .replace('__HOST_BYTES__', () => Buffer.from(host).toString('base64'))
    .replace(/<\/script/gi, '<\\/script');
  const html = fs
    .readFileSync('src/index.html', 'utf8')
    .replace('@@BUNDLE@@', () => code)
    .replace('@@SHOP@@', () => fs.readFileSync('src/shop.css', 'utf8'))
    .replace('@@CHARACTERS@@', () => fs.readFileSync('src/characters.css', 'utf8'))
    .replace('@@TOUCH@@', () => fs.readFileSync('src/touch.css', 'utf8'))
    .replace(/@@PREVIEW_([a-z]+)@@/g, (_, id) =>
      fs.readFileSync('src/previews/' + id + '.webp', 'base64'),
    )
    .replace('@@COURSE_CSS@@', () => fs.readFileSync('src/courses.css', 'utf8'))
    .replace('@@PETS@@', () => fs.readFileSync('src/pets/showroom.css', 'utf8'))
    .replace('@@PARTY@@', () => fs.readFileSync('src/party.css', 'utf8'))
    .replace('@@TITLE@@', () => fs.readFileSync('title.webp', 'base64'))
    .replace('@@RACE@@', () => fs.readFileSync('Race.ttf', 'base64'))
    .replace('@@UI@@', () => fs.readFileSync('UI.ttf', 'base64'));
  fs.writeFileSync(
    file,
    html.replace('</html>', () => '\n<!-- ' + notices + ' -->\n</html>'),
  );
}
fs.mkdirSync('dist', { recursive: true });
await Promise.all([
  buildClient('Cleanup-on-Lap-Three.html', false),
  buildClient('dist/index.html', true),
]);
