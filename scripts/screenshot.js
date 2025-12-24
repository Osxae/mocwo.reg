const fs = require('fs');
const path = require('path');
const puppeteer = require('puppeteer');

(async () => {
  const outDir = path.join(__dirname, '..', 'screenshots');
  fs.mkdirSync(outDir, { recursive: true });

  const browser = await puppeteer.launch({ args: ['--no-sandbox', '--disable-setuid-sandbox'] });
  try {
    const page = await browser.newPage();

    const pages = [
      { url: 'http://localhost:3000/', name: 'home' },
      { url: 'http://localhost:3000/register.html', name: 'register' }
    ];

    // Desktop viewport
    await page.setViewport({ width: 1366, height: 768 });
    for (const p of pages) {
      try {
        await page.goto(p.url, { waitUntil: 'networkidle2', timeout: 15000 });
        const out = path.join(outDir, `desktop-${p.name}.png`);
        await page.screenshot({ path: out, fullPage: true });
        console.log('Saved', out);
      } catch (err) {
        console.error('Desktop capture failed for', p.url, err.message);
      }
    }

    // Mobile emulation: set viewport and iPhone-like userAgent
    await page.setViewport({ width: 375, height: 812, isMobile: true, hasTouch: true });
    await page.setUserAgent('Mozilla/5.0 (iPhone; CPU iPhone OS 14_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/14.0 Mobile/15A372 Safari/604.1');
    for (const p of pages) {
      try {
        await page.goto(p.url, { waitUntil: 'networkidle2', timeout: 15000 });
        const out = path.join(outDir, `mobile-${p.name}.png`);
        await page.screenshot({ path: out, fullPage: true });
        console.log('Saved', out);
      } catch (err) {
        console.error('Mobile capture failed for', p.url, err.message);
      }
    }
  } finally {
    await browser.close();
  }
})();
