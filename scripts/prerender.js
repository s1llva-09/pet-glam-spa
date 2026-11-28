#!/usr/bin/env node
/*
 * Pet Glam Spa — prerender: opens every page in a headless browser and saves the finished HTML,
 * so search engines and slow phones get the header, menu, prices and photos without waiting for JavaScript.
 * The scripts still run in the visitor's browser and refresh anything live (open hours, chosen salon, reviews).
 */
const { chromium } = require('playwright');
const { spawn } = require('child_process');
const fs = require('fs'), path = require('path');
const DIST = path.join(__dirname, '..', 'dist'), PORT = 8771;

const files = [];
(function walk(dir) {
  for (const f of fs.readdirSync(dir)) {
    const full = path.join(dir, f);
    if (f === 'media') continue;
    if (fs.statSync(full).isDirectory()) walk(full); else if (f.endsWith('.html')) files.push(path.relative(DIST, full));
  }
})(DIST);

(async () => {
  const server = spawn('python3', [path.join(__dirname, 'serve.py'), 'fallback', String(PORT)], { stdio: 'ignore' });
  await new Promise(r => setTimeout(r, 800));
  const browser = await chromium.launch();
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  // Live or animated parts are left for the browser: reviews, motion and external requests.
  await context.route('**/*', route => {
    const u = route.request().url();
    if (!u.startsWith(`http://127.0.0.1:${PORT}/`) || /\/(motion|reviews)\.js$|\/api\//.test(u) || /\.(mp4|webp|png|jpe?g)$/.test(u)) return route.abort();
    return route.continue();
  });
  const page = await context.newPage();
  for (const file of files) {
    const url = `http://127.0.0.1:${PORT}/${file.replace(/(^|\/)index\.html$/, '$1').replace(/\.html$/, '')}`;
    await page.goto(url, { waitUntil: 'load' });
    await page.waitForTimeout(300);
    let html = await page.evaluate(() => {
      document.querySelectorAll('#mobile-booking,#salon-sheet,.lightbox').forEach(n => n.remove());
      document.querySelectorAll('[data-open]').forEach(n => { n.textContent = ''; });
      return '<!doctype html>\n' + document.documentElement.outerHTML;
    });
    fs.writeFileSync(path.join(DIST, file), html + '\n');
    console.log('prerendered', file, Math.round(html.length / 1024) + ' KB');
  }
  await browser.close();
  server.kill();
})().catch(e => { console.error(e); process.exit(1); });
