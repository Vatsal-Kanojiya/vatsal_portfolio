// Review helper: screenshots, load metrics and an axe pass for one origin.
// Usage: node tools/review/measure.mjs <origin> <outDir> [path …]
import { chromium, devices } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { mkdirSync } from 'node:fs';

const [origin, out, ...paths] = process.argv.slice(2);
const pages = paths.length ? paths : ['/'];
mkdirSync(out, { recursive: true });
const browser = await chromium.launch();
const slug = (p) => p.replace(/^\/|\/$/g, '').replace(/\W+/g, '-') || 'home';

for (const [name, size] of [['desktop', { width: 1440, height: 900 }], ['mobile', { width: 390, height: 844 }]]) {
  for (const theme of ['light', 'dark']) {
    const ctx = await browser.newContext({ viewport: size, colorScheme: theme, reducedMotion: 'reduce', ...(name === 'mobile' && { userAgent: devices['Pixel 7'].userAgent, isMobile: true, hasTouch: true }) });
    for (const p of pages) {
      const page = await ctx.newPage();
      await page.addInitScript(() => {
        window.__m = { lcp: 0, cls: 0 };
        new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__m.lcp = e.startTime, window.__m.el = e.element?.tagName + ' ' + (e.element?.textContent ?? '').trim().slice(0, 40); }).observe({ type: 'largest-contentful-paint', buffered: true });
        new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__m.cls += e.value; }).observe({ type: 'layout-shift', buffered: true });
      });
      const cdp = await ctx.newCDPSession(page);
      await cdp.send('Network.enable');
      if (name === 'mobile') { // Lighthouse's "slow 4G" and a 4x slower CPU
        await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 150, downloadThroughput: 1.6e6 / 8, uploadThroughput: 750e3 / 8 });
        await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
      }
      let bytes = 0, reqs = 0;
      cdp.on('Network.loadingFinished', (e) => { bytes += e.encodedDataLength; reqs++; });
      await page.goto(origin + p, { waitUntil: 'load' });
      await page.evaluate(() => document.fonts.ready);
      await page.waitForTimeout(500);
      const m = await page.evaluate(() => { const n = performance.getEntriesByType('navigation')[0]; return { ttfb: Math.round(n.responseStart), fcp: Math.round(performance.getEntriesByName('first-contentful-paint')[0]?.startTime ?? 0), lcp: Math.round(window.__m.lcp), el: window.__m.el, cls: +window.__m.cls.toFixed(3), height: document.documentElement.scrollHeight, words: document.querySelector('main').innerText.split(/\s+/).length }; });
      if (name === 'mobile') await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
      const file = `${out}/${slug(p)}-${name}-${theme}`;
      await page.screenshot({ path: `${file}.jpg`, type: 'jpeg', quality: 72 });
      const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
      console.log(JSON.stringify({ p, name, theme, ...m, kb: Math.round(bytes / 1024), reqs, axe: violations.map((v) => v.id) }));
      if (theme === 'light') { await page.evaluate(() => document.querySelectorAll('[data-reveal]').forEach((e) => e.classList.add('is-in'))); await page.waitForTimeout(300); await page.screenshot({ path: `${file}-full.png`, fullPage: true }); }
      await page.close();
    }
    await ctx.close();
  }
}
await browser.close();
