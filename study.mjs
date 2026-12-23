import { build } from 'esbuild';
import { writeFileSync } from 'node:fs';
const bundle = await build({
  entryPoints: ['src/study.js'],
  bundle: true,
  write: false,
  format: 'iife',
  minify: true,
});
writeFileSync(
  'Motion-Study.html',
  '<!doctype html><meta charset="utf-8"><title>Grip and recovery</title><style>body{display:grid;place-content:center;margin:0;min-height:100vh;color:white;background:#0e2242;font:16px Arial}canvas{width:min(94vw,850px)!important;height:auto!important;margin-top:15px}</style><div>1–3 change angle. Space pauses. Left and right step through the motion.</div><script>' +
    bundle.outputFiles[0].text +
    '</script>',
);
