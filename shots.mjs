// Hearth — screenshot runner. Serves app/ on an ephemeral localhost port,
// opens each route from shots.json in Chromium, waits for the view to signal
// readiness, and saves a JPEG (quality 80, re-shot lower if still too big).
import { createRequire } from 'node:module';
import { readFileSync, writeFileSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { createReadStream, existsSync, statSync as stat } from 'node:fs';
import { extname, join, normalize, resolve } from 'node:path';

const require = createRequire(import.meta.url);
const { chromium } = require('/home/hatch/workspace/hunts/noir-wallet/extension/node_modules/.pnpm/playwright-core@1.61.1/node_modules/playwright-core');

const repoRoot = resolve(process.argv[2] || '.');
const appRoot = join(repoRoot, 'app');
const shots = JSON.parse(readFileSync(join(repoRoot, 'shots.json'), 'utf8'));

const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8' };

const server = createServer((req, res) => {
  const urlPath = decodeURIComponent(new URL(req.url || '/', 'http://localhost').pathname);
  const rel = normalize(urlPath).replace(/^(\.\.[/\\])+/, '').replace(/^[/\\]/, '');
  const file = join(appRoot, rel === '' ? 'index.html' : rel);
  if (!file.startsWith(appRoot) || !existsSync(file) || !stat(file).isFile()) {
    res.writeHead(404); res.end('not found');
    return;
  }
  res.writeHead(200, { 'content-type': TYPES[extname(file)] || 'application/octet-stream' });
  createReadStream(file).pipe(res);
});

await new Promise((resolveListen) => server.listen(0, '127.0.0.1', resolveListen));
const port = server.address().port;

const browser = await chromium.launch({
  executablePath: '/home/hatch/.cache/ms-playwright/chromium-1228/chrome-linux64/chrome',
  args: ['--no-sandbox'],
});

for (const shot of shots) {
  const page = await browser.newPage({ viewport: shot.viewport });
  page.on('pageerror', (err) => console.error(`[${shot.file}] page error:`, String(err)));
  page.on('console', (msg) => {
    if (msg.type() === 'error') console.error(`[${shot.file}] console error:`, msg.text());
  });
  await page.goto(`http://127.0.0.1:${port}/${shot.path}`, { waitUntil: 'networkidle' });
  await page.waitForFunction(() => window.__shotReady === true, null, { timeout: 10000 });
  await page.waitForTimeout(400);
  const outPath = join(repoRoot, 'screenshots', shot.file);
  let quality = 80;
  await page.screenshot({ path: outPath, type: 'jpeg', quality });
  let size = statSync(outPath).size;
  while (size > 250 * 1024 && quality > 50) {
    quality -= 10;
    await page.screenshot({ path: outPath, type: 'jpeg', quality });
    size = statSync(outPath).size;
  }
  console.log(`${shot.file}: ${size} bytes (q${quality})`);
  await page.close();
}

await browser.close();
server.close();
console.log('done');
