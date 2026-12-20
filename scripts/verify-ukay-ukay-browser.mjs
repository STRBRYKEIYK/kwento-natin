import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';

const { chromium } = createRequire(import.meta.url)(
  process.env.PLAYWRIGHT_MODULE || 'playwright',
);
const host = process.env.UKAY_VERIFY_HOST || 'http://127.0.0.1:4173';
const output = 'artifacts/ukay-ukay';
const viewports = process.env.UKAY_VIEWPORTS
  ? process.env.UKAY_VIEWPORTS.split(',').map(v => v.split('x').map(Number))
  : [
      [320, 568],
      [375, 812],
      [390, 844],
      [430, 932],
      [768, 1024],
      [1024, 768],
      [1440, 900],
      [1920, 1080],
    ];

await mkdir(output, { recursive: true });
const browser = await chromium.launch({ headless: true });
const errors = [];
const report = [];

async function assertLayout(page, width, label) {
  const result = await page.evaluate(() => {
    const scrollWidth = document.documentElement.scrollWidth;
    const innerW = window.innerWidth;
    const smallControls = [...document.querySelectorAll('.uk-page button, .uk-page a')]
      .filter(el => {
        const style = getComputedStyle(el);
        const box = el.getBoundingClientRect();
        return style.display !== 'none' && style.visibility !== 'hidden' && box.width > 0 && box.height > 0;
      })
      .map(el => {
        const box = el.getBoundingClientRect();
        return {
          text: (el.getAttribute('aria-label') || el.textContent || '').trim().slice(0, 40),
          w: Math.round(box.width),
          h: Math.round(box.height),
        };
      })
      .filter(c => c.w < 43.5 || c.h < 43.5);

    const brokenImgs = [...document.querySelectorAll('.uk-page img')]
      .filter(img => {
        const box = img.getBoundingClientRect();
        return box.width > 0 && img.complete && img.naturalWidth === 0;
      })
      .map(img => img.getAttribute('src'));

    return { scrollWidth, innerW, smallControls, brokenImgs };
  });

  assert.ok(
    result.scrollWidth <= result.innerW + 1,
    `${width}px ${label}: horizontal overflow (${result.scrollWidth} > ${result.innerW})`,
  );
  assert.deepEqual(result.smallControls, [], `${width}px ${label}: undersized controls`);
  assert.deepEqual(result.brokenImgs, [], `${width}px ${label}: broken images`);
}

try {
  for (const [width, height] of viewports) {
    const page = await browser.newPage({
      viewport: { width, height },
      isMobile: width < 768,
      hasTouch: width < 768,
      reducedMotion: 'reduce',
      acceptDownloads: true,
    });
    page.on('pageerror', err => errors.push(`[${width}] pageerror: ${err.message}`));
    page.on('console', msg => {
      if (msg.type() === 'error') errors.push(`[${width}] console.error: ${msg.text()}`);
    });

    await page.goto(`${host}/ukay-ukay/`, { waitUntil: 'networkidle' });
    await page.getByRole('heading', { level: 1 }).waitFor();
    await assertLayout(page, width, 'hero');

    if ([320, 390, 1440].includes(width)) {
      await page.screenshot({ path: `${output}/${width}-hero.png`, fullPage: false });
    }

    // Direct letter path check before selecting any clothes
    await page.locator('.uk-hero').getByRole('button', { name: 'Basahin muna ang sulat' }).click();
    await page.getByText('KAHIT ANONG DAMIT PA ANG MAPILI NATIN').waitFor();
    await assertLayout(page, width, 'direct-letter');

    // Replay reset back to fitting room
    await page.getByRole('button', { name: 'Ulit tayo' }).click();
    await page.getByRole('heading', { name: 'Anong bagay kay Chico?' }).waitFor();

    // Select a top, bottom, and footwear
    await page.getByRole('radio', { name: /Navy quarter zip/i }).click();
    await page.getByRole('tab', { name: /Bottom/i }).click();
    await page.getByRole('radio', { name: /Straight-cut blue jeans/i }).click();
    await page.getByRole('tab', { name: /Final touch/i }).click();
    await page.getByRole('radio', { name: /Warm brown shoes/i }).click();
    await assertLayout(page, width, 'fitting');

    if ([320, 390, 1440].includes(width)) {
      await page.locator('#fitting').scrollIntoViewIfNeeded();
      await page.waitForTimeout(200);
      await page.screenshot({ path: `${output}/${width}-fitting.png`, fullPage: false });
    }

    // Palette pick & confirm
    await page.getByRole('radio', { name: /Navy & Oatmeal/i }).click();
    await page.getByRole('button', { name: 'Ito na ang look natin' }).click();
    await assertLayout(page, width, 'lookbook');

    // Real PNG Canvas export verification (on 390 & 1440)
    if (width === 390 || width === 1440) {
      await page.locator('#keepsake').scrollIntoViewIfNeeded();
      await page.waitForTimeout(250);
      await page.screenshot({ path: `${output}/${width}-keepsake.png`, fullPage: false });
      const [download] = await Promise.all([
        page.waitForEvent('download'),
        page.getByRole('button', { name: 'Save lookbook' }).click(),
      ]);
      const stream = await download.createReadStream();
      const chunks = [];
      for await (const chunk of stream) chunks.push(chunk);
      const buffer = Buffer.concat(chunks);
      assert.ok(buffer.length > 50_000, `${width}px: exported PNG too small (${buffer.length} bytes)`);
      assert.equal(buffer[0], 0x89, 'Not a valid PNG header');
      assert.equal(buffer.subarray(1, 4).toString('ascii'), 'PNG', 'Not a valid PNG signature');
    }

    // Pocket reveal & live edit after reveal
    await page.getByRole('button', { name: 'Buksan ang munting sulat' }).click();
    await page.getByText('Navy quarter zip ang pinili mo po!').waitFor();
    await assertLayout(page, width, 'pocket-open');

    if ([320, 390, 1440].includes(width)) {
      await page.locator('#pocket').scrollIntoViewIfNeeded();
      await page.waitForTimeout(250);
      await page.screenshot({ path: `${output}/${width}-pocket.png`, fullPage: false });
      await page.screenshot({ path: `${output}/${width}-full.png`, fullPage: true });
    }

    report.push({ width, height, overflow: false, controls44: true, imagesOk: true });
    console.log(`PASS ${width}x${height}`);
    await page.close();
  }

  // Test failed-image resilience (letter still opens and reads cleanly)
  const failPage = await browser.newPage({ viewport: { width: 390, height: 844 } });
  await failPage.route('**/*.webp', route => route.abort());
  await failPage.goto(`${host}/ukay-ukay/`, { waitUntil: 'domcontentloaded' });
  await failPage.locator('.uk-hero').getByRole('button', { name: 'Basahin muna ang sulat' }).click();
  await failPage.getByText('May nakatago pala sa pocket ko, ASAWAAAA.').waitFor();
  await failPage.close();
  console.log('PASS failed-image fallback: direct letter still opens cleanly');

  assert.deepEqual(errors, [], `Browser errors detected:\n${errors.join('\n')}`);
  await writeFile(`${output}/verification.json`, JSON.stringify({ host, report, errors }, null, 2));
} finally {
  await browser.close();
}
