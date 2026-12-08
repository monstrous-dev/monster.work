import { chromium } from '@playwright/test';
import { spawn } from 'node:child_process';
const server = spawn('node', ['build/index.js'], { env: { ...process.env, PORT: '47290', HOST: '127.0.0.1', MONSTER_WORK_HOME: 'e2e/.ledger', MONSTER_NO_PROCESSOR: '1', MONSTER_NO_DEMO: '1', MONSTER_LOCAL_UI: '1', APP_ORIGIN: 'http://127.0.0.1:47291' }, stdio: 'ignore', detached: true });
await new Promise(r => setTimeout(r, 3000));
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
await page.goto('http://127.0.0.1:47290/');
await page.waitForTimeout(1200);
await page.evaluate(() => {
  document.querySelector('.home-log').insertAdjacentHTML('beforeend', `
    <div class="msg m-user"><span class="msg-role">you</span><p class="msg-body">tell me something about my workspace</p></div>
    <div class="msg m-assistant"><div class="msg-head"><span class="msg-role">chief</span></div><div class="msg-body lite"><p><strong>Your workspace</strong> has four registered projects.</p><ul><li class="lite-row"><span class="lite-row-title"><strong>Data Monster</strong></span><span class="lite-row-status">1 item, 1 failed run</span></li><li>Plain bullet with <code>inline code</code></li></ul></div></div>`);
  const body = document.querySelector('.msg-body');
  const cs = getComputedStyle(body);
  const sw = document.querySelector('.ui-segment').getBoundingClientRect();
  const greeting = document.querySelector('.home-greeting').getBoundingClientRect();
  const pill = document.querySelector('.msg-role').getBoundingClientRect();
  return {
    font: cs.fontSize + '/' + cs.lineHeight,
    pillLeft: Math.round(pill.left),
    switchRight: Math.round(sw.right), greetingRight: Math.round(greeting.right)
  };
});
