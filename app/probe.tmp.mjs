import { chromium } from '@playwright/test';
const b = await chromium.launch();
const page = await b.newPage({ viewport: { width: 1000, height: 800 } });
await page.goto('http://127.0.0.1:47290/');
await page.waitForSelector('.notif-bell');
await page.locator('.notif-bell').click();
await page.waitForSelector('.notif-panel');
const r = await page.evaluate(() => {
  const g = (s) => { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(); return { s, x: r.x, y: r.y, w: r.width, h: r.height }; };
  return {
    panel: g('.notif-panel'),
    bell: g('.notif-bell'),
    card: g('[data-id="board-live-run-card"]'),
    panelStyle: (() => { const e = document.querySelector('.notif-panel'); return e.getAttribute('style'); })(),
    panelParent: document.querySelector('.notif-panel').parentElement.tagName
  };
});
console.log(JSON.stringify(r, null, 2));
await b.close();
