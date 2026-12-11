import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { mkdir } from 'node:fs/promises';
import { SEED_RECIPES } from '../src/pages/recipeBookData.js';
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE || 'playwright');
const host = process.env.RECIPE_VERIFY_HOST || 'http://127.0.0.1:5173';
await mkdir('artifacts/recipe-book', { recursive: true });
const browser = await chromium.launch({ headless: true });
const errors = [];
async function open(options) {
  const page = await browser.newPage(options);
  page.on('pageerror', e => errors.push(e.message));
  await page.goto(`${host}/lutong-pagmamahal/`);
  await page.getByRole('button', { name: 'Open The Felipe Family Recipe Book', exact: true }).waitFor();
  assert.equal(await page.locator('audio').evaluate(a => a.paused), true);
  return page;
}
async function noOverflow(page, label) {
  const sizes = await page.evaluate(() => ({ viewport: innerWidth, content: document.documentElement.scrollWidth }));
  assert.ok(sizes.content <= sizes.viewport, `Overflow ${label}: ${JSON.stringify(sizes)}`);
}
async function turnToFirst(page) {
  await page.getByRole('button', { name: 'Open The Felipe Family Recipe Book', exact: true }).click();
  await page.getByRole('button', { name: 'Next page', exact: true }).click();
  await page.getByRole('heading', { name: 'Musubi ni Chica', exact: true }).waitFor();
}
try {
  const page = await open({ viewport: { width: 1440, height: 1000 } });
  await page.screenshot({ path: 'artifacts/recipe-book/desktop-cover.png', fullPage: true });
  await turnToFirst(page);
  for (const [index, duration] of [[0, 22.42], [1, 27.29]]) {
    await page.getByRole('heading', { name: SEED_RECIPES[index].title, exact: true }).waitFor();
    await page.waitForFunction(url => document.querySelector('video')?.getAttribute('src') === url, SEED_RECIPES[index].videoUrl);
    await page.locator('video').waitFor();
    // Bring lazy photos into the viewport before requiring them to decode.
    for (const img of await page.locator('img').all()) await img.scrollIntoViewIfNeeded();
    await page.waitForFunction(() => document.querySelector('video').readyState >= 1 && [...document.images].every(i => i.complete && i.naturalWidth > 0), null, { timeout: 45000 });
    const media = await page.locator('video').evaluate(v => ({ duration: v.duration, controls: v.controls, playsInline: v.playsInline, preload: v.preload, paused: v.paused }));
    assert.ok(Math.abs(media.duration - duration) < 0.1, 'Wrong supplied video');
    assert.ok(media.controls && media.playsInline && media.paused && media.preload === 'metadata');
    await page.getByRole('button', { name: 'Play Bawat Daan background music', exact: true }).click();
    await page.waitForFunction(() => !document.querySelector('audio').paused);
    await page.locator('video').evaluate(v => v.play());
    await page.waitForFunction(() => document.querySelector('audio').paused && !document.querySelector('video').paused);
    await page.locator('video').evaluate(v => v.pause());
    console.log(`PASS chapter ${index + 1}: original photos decode, supplied video plays (${media.duration}s), music pauses`);
    if (index === 0) await page.getByRole('button', { name: 'Next page', exact: true }).click();
  }
  await page.getByRole('button', { name: 'Final Page', exact: true }).click();
  await page.getByText('THANK YOU FOR TODAY, ASAWA KO.', { exact: true }).waitFor();
  await page.screenshot({ path: 'artifacts/recipe-book/desktop-dedication.png', fullPage: true });
  await page.getByRole('button', { name: 'Close Book', exact: true }).click();
  await page.getByRole('button', { name: 'Open The Felipe Family Recipe Book', exact: true }).waitFor();
  assert.equal(await page.getByRole('link', { name: /Library/ }).getAttribute('href'), '/?book=alaala&p=5');
  await page.close();
  for (const width of [320, 360, 390, 430]) {
    const phone = await open({ viewport: { width, height: 844 }, isMobile: true, hasTouch: true, reducedMotion: 'reduce' });
    await noOverflow(phone, `${width} cover`);
    await phone.screenshot({ path: `artifacts/recipe-book/phone-${width}-cover.png`, fullPage: true });
    await turnToFirst(phone);
    for (let i = 0; i < SEED_RECIPES.length; i++) {
      await phone.getByRole('heading', { name: SEED_RECIPES[i].title, exact: true }).waitFor();
      await noOverflow(phone, `${width} chapter ${i + 1}`);
      if (i === 0) {
        await phone.getByRole('button', { name: /Edit Page/ }).click();
        await phone.getByLabel('Mga Sangkap (Ingredients)').fill('Draft for layout verification');
        await noOverflow(phone, `${width} editor`);
        await phone.getByRole('button', { name: 'Cancel', exact: true }).click();
      }
      await phone.getByRole('button', { name: 'Next page', exact: true }).click();
    }
    await phone.getByText('THANK YOU FOR TODAY, ASAWA KO.', { exact: true }).waitFor();
    await noOverflow(phone, `${width} dedication`);
    await phone.getByRole('button', { name: 'Contents', exact: true }).click();
    await noOverflow(phone, `${width} contents`);
    await phone.getByRole('button', { name: '+ Add Recipe', exact: true }).click();
    await noOverflow(phone, `${width} add recipe`);
    await phone.close();
    console.log(`PASS ${width}px phone: cover, 13 chapters, editor, final dedication, contents and add form fit`);
  }
  assert.deepEqual(errors, []);
} finally { await browser.close(); }
