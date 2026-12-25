import { test, expect } from '@playwright/test';
import { VIEWS, pageIn } from './helpers';

test('every internal link and #anchor on the site resolves', async ({ page, request }) => {
  const queue = ['/'], pages = new Map<string, Set<string>>(), links: [from: string, path: string, hash: string][] = [];
  while (queue.length) {
    const path = queue.shift()!;
    if (pages.has(path)) continue;
    const res = await request.get(path);
    expect(res.status(), path).toBe(200);
    if (!res.headers()['content-type']?.includes('text/html')) { pages.set(path, new Set()); continue; }
    const { ids, hrefs } = await page.evaluate((html) => {
      const doc = new DOMParser().parseFromString(html, 'text/html');
      return { ids: [...doc.querySelectorAll('[id]')].map((e) => e.id), hrefs: [...doc.querySelectorAll('a[href]')].map((a) => a.getAttribute('href')!) };
    }, await res.text());
    pages.set(path, new Set(ids));
    for (const href of hrefs) {
      const url = new URL(href, `http://site${path}`);
      if (url.host !== 'site' || !url.protocol.startsWith('http')) continue;
      links.push([path, url.pathname, url.hash.slice(1)]);
      queue.push(url.pathname);
    }
  }
  expect(pages.size).toBeGreaterThan(10);
  for (const [from, path, hash] of links) if (hash) expect.soft(pages.get(path)!.has(hash), `${from} → ${path}#${hash}`).toBe(true);
});

test('the first phone screen offers the résumé and an email link, in every view', async ({ browser }) => {
  for (const view of VIEWS) {
    const page = await pageIn(browser, view, 'light', { width: 390, reducedMotion: true });
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/');
    await page.evaluate(() => document.fonts.ready);
    for (const name of ['Download résumé', 'Email me']) await expect.soft(page.getByRole('link', { name }), `${view}: ${name}`).toBeInViewport({ ratio: 1 });
    await expect.soft(page.locator('header').getByRole('link', { name: 'Contact' }), view).toBeInViewport({ ratio: 1 });
    await page.context().close();
  }
});

test('a hard problem is one click from the home page', async ({ page }) => {
  await page.goto('/');
  await page.locator('#problems li a').first().click();
  await expect(page).toHaveURL(/\/projects\/.+\/#.+/);
  await expect(page.locator('article:target')).toBeInViewport();
  await expect(page.locator('article:target dt')).toHaveText(['Problem', 'Constraint', 'Decision', 'Result']);
});

test('the email address is protected from rewriting, and no internal notes ship', async ({ request }) => {
  // Cloudflare replaces addresses with "[email protected]" unless they sit between these comments
  const html = await (await request.get('/')).text();
  const outside = html.replace(/<!--email_off-->[\s\S]*?<!--\/email_off-->/g, '');
  expect(outside).not.toContain('href="mailto:');
  for (const path of ['/', '/projects/hvac-service/', '/projects/notification-router/']) expect(await (await request.get(path)).text(), path).not.toContain('TODO');
});
