import puppeteer from 'puppeteer';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const url = process.argv[2] || 'http://localhost:3000';
const label = process.argv[3] || '';
const OUT_DIR = path.resolve(__dirname, 'temporary screenshots');
if (!fs.existsSync(OUT_DIR)) fs.mkdirSync(OUT_DIR, { recursive: true });

let n = 1;
while (true) {
  const suffix = label ? `-${label}` : '';
  const candidate = path.join(OUT_DIR, `screenshot-${n}${suffix}.png`);
  if (!fs.existsSync(candidate)) break;
  n++;
}

const browser = await puppeteer.launch({
  headless: 'new',
  args: ['--no-sandbox', '--disable-setuid-sandbox'],
});
try {
  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 2 });
  await page.goto(url, { waitUntil: 'networkidle0' });
  await page.evaluate(() => document.fonts && document.fonts.ready);
  await new Promise(r => setTimeout(r, 600));

  const suffix = label ? `-${label}` : '';
  const heroPath = path.join(OUT_DIR, `screenshot-${n}${suffix}.png`);
  await page.screenshot({ path: heroPath, fullPage: false });
  console.log(`wrote ${heroPath}`);

  const fullPath = path.join(OUT_DIR, `screenshot-${n}${suffix}-full.png`);
  await page.screenshot({ path: fullPath, fullPage: true });
  console.log(`wrote ${fullPath}`);
} finally {
  await browser.close();
}
