// node build.mjs            → dist/ (실제 앱)
// node build.mjs --emulator → dist-test/ (시험용)
// node build.mjs --demo     → dist-demo/index.html (체험판 한 파일)
import { build } from 'esbuild';
import { createHash } from 'node:crypto';
import { cp, mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises';

const flag = (f) => process.argv.includes(f);
const mode = flag('--demo') ? 'demo' : flag('--emulator') ? 'test' : 'app';
const out = { app: 'dist', test: 'dist-test', demo: 'dist-demo' }[mode];
const onlyWoff2 = { name: 'only-woff2', setup(b) { b.onLoad({ filter: /@fontsource.*\.css$/ }, async (a) => ({ contents: (await readFile(a.path, 'utf8')).replace(/,\s*url\([^)]*\.woff\)\s*format\('woff'\)/g, ''), loader: 'css' })); } };
const common = { bundle: true, jsx: 'automatic', jsxImportSource: 'preact', target: ['es2022', 'safari16'], define: { __EMULATOR__: String(mode === 'test'), 'process.env.NODE_ENV': '"production"' }, plugins: [onlyWoff2], loader: { '.woff2': 'file' }, logLevel: 'warning', charset: 'utf8' };

await rm(out, { recursive: true, force: true });
await mkdir(out, { recursive: true });

if (mode === 'demo') {
  const r = await build({ ...common, entryPoints: ['src/demo.jsx'], outfile: 'x.js', write: false });
  const js = r.outputFiles.find((f) => f.path.endsWith('.js')).text.replaceAll('</script', '<\\/script');
  const css = r.outputFiles.find((f) => f.path.endsWith('.css')).text;
  const html = (await readFile('static/demo.html', 'utf8')).replace('/*CSS*/', () => css).replace('/*JS*/', () => js);
  await writeFile(`${out}/index.html`, html);
} else {
  const { firebaseConfig } = await import('./src/config.js');
  if (mode === 'app' && !firebaseConfig) console.warn('주의: src/config.js에 Firebase 연결 정보가 아직 없습니다. 이 빌드는 실제로 연결되지 않습니다.');
  await build({ ...common, entryPoints: { app: 'src/main.jsx' }, outdir: out, minify: true, entryNames: '[name]-[hash]', assetNames: 'fonts/[name]-[hash]' });
  for (const f of await readdir('static')) if (!['index.html', 'demo.html', 'sw.js'].includes(f)) await cp(`static/${f}`, `${out}/${f}`);
  const files = await readdir(out);
  const js = files.find((f) => /^app-.*\.js$/.test(f)), css = files.find((f) => /^app-.*\.css$/.test(f));
  await writeFile(`${out}/index.html`, (await readFile('static/index.html', 'utf8')).replace('%JS%', js).replace('%CSS%', css));
  const shell = ['./', js, css, ...files.filter((f) => /\.(png|webmanifest)$/.test(f))];
  const version = createHash('sha256').update(shell.join() + (await readFile(`${out}/index.html`))).digest('hex').slice(0, 10);
  await writeFile(`${out}/sw.js`, (await readFile('static/sw.js', 'utf8')).replace('%VERSION%', version).replace('%SHELL%', JSON.stringify(shell)));
}
