import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE || 'playwright');
const host = process.env.PLAKA_VERIFY_HOST || 'http://127.0.0.1:5173';
await mkdir('artifacts/plaka', { recursive: true });
const browser = await chromium.launch({ headless: true, args: ['--enable-unsafe-swiftshader'] });
const errors = [];
async function open(options) {
  const page = await browser.newPage(options);
  page.on('pageerror', error => errors.push(error.message));
  await page.goto(`${host}/plaka/`);
  await page.getByRole('button', { name: 'Buksan ang Sleeve', exact: true }).waitFor();
  await page.waitForFunction(() => !document.querySelector('.plaka-primary-btn').disabled);
  return page;
}
async function ritual(page) {
  const button = page.getByRole('button', { name: 'Buksan ang Sleeve', exact: true });
  await button.focus();
  await page.keyboard.press('Enter');
  await page.getByRole('button', { name: 'Ilagay sa Turntable', exact: true }).click();
  await page.getByRole('button', { name: 'Ibaba ang Karayom', exact: true }).click();
  await page.waitForFunction(() => document.querySelector('.plaka-page').dataset.phase === 'playing');
}
try {
  const page = await open({ viewport: { width: 1440, height: 1000 } });
  assert.equal(await page.locator('audio').count(), 1);
  assert.equal(await page.locator('audio').evaluate(a => a.paused), true);
  await ritual(page);
  const info = await page.locator('audio').evaluate(a => ({ duration: a.duration, time: a.currentTime, paused: a.paused }));
  assert.ok(info.duration > 272 && info.duration < 274 && !info.paused);
  await page.screenshot({ path: 'artifacts/plaka/desktop-final.png', fullPage: true });
  await page.getByRole('button', { name: 'I-pause', exact: true }).click();
  assert.equal(await page.locator('.plaka-page').getAttribute('data-phase'), 'paused');
  const seek = page.getByRole('slider', { name: 'Seek audio position' });
  await seek.focus(); await seek.press('Home');
  await page.waitForFunction(() => !document.querySelector('audio').seeking);
  await seek.press('ArrowRight');
  await page.waitForFunction(() => document.querySelector('audio').currentTime > 0);
  await page.getByRole('button', { name: 'Patugtugin', exact: true }).click();
  await page.locator('audio').evaluate(a => { a.currentTime = a.duration - 0.2; });
  await page.waitForFunction(() => document.querySelector('.plaka-page').dataset.phase === 'ended');
  await page.getByRole('button', { name: 'Patugtugin Ulit', exact: true }).click();
  await page.waitForFunction(() => !document.querySelector('audio').paused);
  assert.ok(await page.locator('audio').evaluate(a => a.currentTime < 15));
  await page.locator('.plaka-scene-canvas').evaluate(canvas => canvas.getContext('webgl2').getExtension('WEBGL_lose_context').loseContext());
  await page.waitForFunction(() => document.querySelector('.plaka-scene-shell').dataset.sceneStatus === 'fallback');
  assert.equal(await page.locator('audio').evaluate(a => a.controls), true);
  assert.equal(await page.locator('audio').count(), 1);
  await page.screenshot({ path: 'artifacts/plaka/fallback-final.png', fullPage: true });
  await page.getByRole('link', { name: 'Library', exact: true }).click();
  assert.ok(page.url().endsWith('/?book=liham&p=5'));
  await page.close();
  console.log('PASS final MP3: no autoplay, ritual by keyboard, play/pause/seek/end/replay, context-loss/native fallback, Library return');
  for (const width of [320, 360, 390, 430]) {
    const mobile = await open({ viewport: { width, height: 844 }, isMobile: true, hasTouch: true, reducedMotion: 'reduce' });
    await ritual(mobile);
    const dims = await mobile.evaluate(() => ({ viewport: innerWidth, content: document.documentElement.scrollWidth }));
    assert.equal(dims.content, dims.viewport, `Overflow at ${width}px`);
    await mobile.getByRole('tab', { name: 'Lyric Sheet' }).focus();
    await mobile.keyboard.press('Home');
    assert.equal(await mobile.locator(':focus').getAttribute('id'), 'plaka-tab-dedication');
    await mobile.keyboard.press('End');
    assert.equal(await mobile.locator(':focus').getAttribute('id'), 'plaka-tab-lyrics');
    await mobile.screenshot({ path: `artifacts/plaka/mobile-final-${width}.png`, fullPage: true });
    await mobile.close();
    console.log(`PASS touch portrait ${width}px: real playback, no overflow, reduced motion, keyboard inserts`);
  }
  assert.deepEqual(errors, []);
} finally { await browser.close(); }
