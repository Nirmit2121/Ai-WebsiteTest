const puppeteer = require('puppeteer');
const path = require('path');
const fs = require('fs');

const TARGET = 'file:///' + path.resolve(__dirname, 'index.html').replace(/\\/g, '/');
const OUT_DIR = path.resolve(__dirname, 'screenshots');

const VIEWPORTS = [
  { name: 'desktop', width: 1440, height: 900, deviceScaleFactor: 2 },
  { name: 'laptop',  width: 1280, height: 800, deviceScaleFactor: 2 },
  { name: 'tablet',  width: 820,  height: 1180, deviceScaleFactor: 2 },
  { name: 'mobile',  width: 390,  height: 844,  deviceScaleFactor: 3 },
];

async function run() {
  if (!fs.existsSync(OUT_DIR)) fs.mkdirSync(OUT_DIR, { recursive: true });

  const browser = await puppeteer.launch({
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });

  try {
    for (const vp of VIEWPORTS) {
      const page = await browser.newPage();
      await page.setViewport(vp);
      await page.goto(TARGET, { waitUntil: 'networkidle0' });

      // let fonts settle
      await page.evaluate(() => document.fonts && document.fonts.ready);
      await new Promise(r => setTimeout(r, 600));

      // viewport-sized shot (above-the-fold hero)
      const heroPath = path.join(OUT_DIR, `${vp.name}-hero.png`);
      await page.screenshot({ path: heroPath, fullPage: false });
      console.log(`wrote ${heroPath}`);

      // full-page shot
      const fullPath = path.join(OUT_DIR, `${vp.name}-full.png`);
      await page.screenshot({ path: fullPath, fullPage: true });
      console.log(`wrote ${fullPath}`);

      await page.close();
    }
  } finally {
    await browser.close();
  }
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
